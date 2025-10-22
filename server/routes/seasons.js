const express = require('express');
const router = express.Router();
const db = require('../database');

// Получить все сезоны
router.get('/', async (req, res) => {
  try {
    const seasons = await db.all('SELECT * FROM seasons ORDER BY start_date DESC');
    
    // Преобразуем даты в правильный формат
    const formattedSeasons = seasons.map(season => ({
      ...season,
      startDate: new Date(season.start_date),
      endDate: new Date(season.end_date),
    }));
    
    res.json(formattedSeasons);
  } catch (error) {
    console.error('Error fetching seasons:', error);
    res.status(500).json({ error: 'Failed to fetch seasons' });
  }
});

// Получить сезон по ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const season = await db.get('SELECT * FROM seasons WHERE id = ?', [id]);
    
    if (!season) {
      return res.status(404).json({ error: 'Season not found' });
    }
    
    // Преобразуем даты в правильный формат
    const formattedSeason = {
      ...season,
      startDate: new Date(season.start_date),
      endDate: new Date(season.end_date),
    };
    
    res.json(formattedSeason);
  } catch (error) {
    console.error('Error fetching season:', error);
    res.status(500).json({ error: 'Failed to fetch season' });
  }
});

// Создать новый сезон
router.post('/', async (req, res) => {
  try {
    const { id, name, startDate, endDate, isCurrent } = req.body;
    
    // Валидация
    if (!id || !name || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Если устанавливается как текущий, сбрасываем флаг у всех остальных сезонов
    if (isCurrent) {
      await db.run('UPDATE seasons SET is_current = 0');
    }
    
    const result = await db.run(
      'INSERT INTO seasons (id, name, start_date, end_date, is_current) VALUES (?, ?, ?, ?, ?)',
      [id, name, startDate, endDate, isCurrent ? 1 : 0]
    );
    
    // Получаем созданный сезон
    const newSeason = await db.get('SELECT * FROM seasons WHERE id = ?', [id]);
    
    // Преобразуем даты в правильный формат
    const formattedSeason = {
      ...newSeason,
      startDate: new Date(newSeason.start_date),
      endDate: new Date(newSeason.end_date),
    };
    
    res.status(201).json(formattedSeason);
  } catch (error) {
    console.error('Error creating season:', error);
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'Season with this ID already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create season' });
    }
  }
});

// Обновить сезон
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, startDate, endDate, isCurrent } = req.body;
    
    // Валидация
    if (!name || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Если устанавливается как текущий, сбрасываем флаг у всех остальных сезонов
    if (isCurrent) {
      await db.run('UPDATE seasons SET is_current = 0');
    }
    
    const result = await db.run(
      'UPDATE seasons SET name = ?, start_date = ?, end_date = ?, is_current = ? WHERE id = ?',
      [name, startDate, endDate, isCurrent ? 1 : 0, id]
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Season not found' });
    }
    
    // Получаем обновленный сезон
    const updatedSeason = await db.get('SELECT * FROM seasons WHERE id = ?', [id]);
    
    // Преобразуем даты в правильный формат
    const formattedSeason = {
      ...updatedSeason,
      startDate: new Date(updatedSeason.start_date),
      endDate: new Date(updatedSeason.end_date),
    };
    
    res.json(formattedSeason);
  } catch (error) {
    console.error('Error updating season:', error);
    res.status(500).json({ error: 'Failed to update season' });
  }
});

// Удалить сезон
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Проверяем, есть ли связанные записи
    const workTasksCount = await db.get('SELECT COUNT(*) as count FROM work_tasks WHERE season_id = ?', [id]);
    const incidentsCount = await db.get('SELECT COUNT(*) as count FROM incidents WHERE season_id = ?', [id]);
    
    if (workTasksCount.count > 0 || incidentsCount.count > 0) {
      return res.status(409).json({ 
        error: 'Cannot delete season with associated work tasks or incidents' 
      });
    }
    
    const result = await db.run('DELETE FROM seasons WHERE id = ?', [id]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Season not found' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting season:', error);
    res.status(500).json({ error: 'Failed to delete season' });
  }
});

// Получить текущий сезон
router.get('/current/season', async (req, res) => {
  try {
    const currentSeason = await db.get('SELECT * FROM seasons WHERE is_current = 1');
    
    if (!currentSeason) {
      return res.status(404).json({ error: 'No current season found' });
    }
    
    // Преобразуем даты в правильный формат
    const formattedSeason = {
      ...currentSeason,
      startDate: new Date(currentSeason.start_date),
      endDate: new Date(currentSeason.end_date),
    };
    
    res.json(formattedSeason);
  } catch (error) {
    console.error('Error fetching current season:', error);
    res.status(500).json({ error: 'Failed to fetch current season' });
  }
});

module.exports = router;
