const express = require('express');
const router = express.Router();
const db = require('../database');

// Получить всех разработчиков
router.get('/', async (req, res) => {
  try {
    const developers = await db.all(`
      SELECT d.*, 
             COUNT(wt.id) as total_tasks,
             AVG(CASE WHEN wt.quality = 'gold' THEN 10 
                      WHEN wt.quality = 'silver' THEN 7 
                      WHEN wt.quality = 'bronze' THEN 4 
                      WHEN wt.quality = 'brown' THEN 1 
                      ELSE 5 END) as avg_quality,
             COUNT(wt.id) as total_tasks_count
      FROM developers d
      LEFT JOIN work_tasks wt ON d.id = wt.developer_id
      GROUP BY d.id
      ORDER BY d.is_active DESC, d.name
    `);
    res.json(developers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить разработчика по ID
router.get('/:id', async (req, res) => {
  try {
    const developer = await db.get('SELECT * FROM developers WHERE id = ?', [
      req.params.id,
    ]);

    if (!developer) {
      return res.status(404).json({ error: 'Разработчик не найден' });
    }

    // Получаем статистику разработчика
    const stats = await db.get(
      `
      SELECT 
        COUNT(wt.id) as total_tasks,
        AVG(CASE WHEN wt.quality = 'gold' THEN 10 
                 WHEN wt.quality = 'yellow' THEN 7 
                 WHEN wt.quality = 'red' THEN 4 
                 WHEN wt.quality = 'brown' THEN 1 
                 ELSE 5 END) as avg_quality,
        COUNT(wt.id) as total_tasks,
        COUNT(wt.id) as total_tasks
      FROM work_tasks wt
      WHERE wt.developer_id = ?
    `,
      [req.params.id]
    );

    // Получаем инциденты, связанные с разработчиком
    const incidents = await db.all(
      `
      SELECT i.*, ic.role, ic.responsibility_percentage
      FROM incidents i
      JOIN incident_contributors ic ON i.id = ic.incident_id
      WHERE ic.developer_id = ?
      ORDER BY i.created_at DESC
    `,
      [req.params.id]
    );

    res.json({
      ...developer,
      stats,
      incidents,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать нового разработчика
router.post('/', async (req, res) => {
  try {
    const { name, email, position, hire_date, is_active = 1 } = req.body;

    const result = await db.run(
      `
      INSERT INTO developers (name, email, position, hire_date, is_active)
      VALUES (?, ?, ?, ?, ?)
    `,
      [name, email, position, hire_date, is_active]
    );

    res.json({ id: result.id, message: 'Разработчик создан' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Найти или создать разработчика по имени
router.post('/find-or-create', async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Имя разработчика обязательно' });
    }

    // Ищем существующего разработчика
    let developer = await db.get(
      'SELECT * FROM developers WHERE name = ? AND is_active = 1',
      [name.trim()]
    );

    // Если не найден, создаем нового
    if (!developer) {
      const result = await db.run(
        `
        INSERT INTO developers (name, is_active)
        VALUES (?, 1)
      `,
        [name.trim()]
      );

      developer = await db.get('SELECT * FROM developers WHERE id = ?', [
        result.id,
      ]);
    }

    res.json(developer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить разработчика
router.put('/:id', async (req, res) => {
  try {
    const { name, email, position, hire_date, is_active } = req.body;

    await db.run(
      `
      UPDATE developers 
      SET name = ?, email = ?, position = ?, hire_date = ?, is_active = ?
      WHERE id = ?
    `,
      [name, email, position, hire_date, is_active, req.params.id]
    );

    res.json({ message: 'Разработчик обновлен' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить разработчика (мягкое удаление)
router.delete('/:id', async (req, res) => {
  try {
    await db.run('UPDATE developers SET is_active = 0 WHERE id = ?', [
      req.params.id,
    ]);
    res.json({ message: 'Разработчик деактивирован' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить статистику разработчика за период
router.get('/:id/stats', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let whereClause = 'WHERE wt.developer_id = ?';
    let params = [req.params.id];

    if (start_date && end_date) {
      whereClause += ' AND wt.date_completed BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    const stats = await db.get(
      `
      SELECT 
        COUNT(wt.id) as total_tasks,
        AVG(CASE WHEN wt.quality = 'gold' THEN 10 
                 WHEN wt.quality = 'yellow' THEN 7 
                 WHEN wt.quality = 'red' THEN 4 
                 WHEN wt.quality = 'brown' THEN 1 
                 ELSE 5 END) as avg_quality,
        COUNT(wt.id) as total_tasks,
        COUNT(wt.id) as total_tasks,
        COUNT(CASE WHEN wt.quality = 'gold' THEN 1 END) as high_quality_tasks,
        COUNT(CASE WHEN wt.quality IN ('red', 'brown') THEN 1 END) as low_quality_tasks
      FROM work_tasks wt
      ${whereClause}
    `,
      params
    );

    // Статистика по инцидентам
    const incidentStats = await db.get(
      `
      SELECT 
        COUNT(ic.incident_id) as total_incidents,
        COUNT(CASE WHEN ic.role = 'caused' THEN 1 END) as caused_incidents,
        COUNT(CASE WHEN ic.role = 'fixed' THEN 1 END) as fixed_incidents,
        AVG(ic.responsibility_percentage) as avg_responsibility
      FROM incident_contributors ic
      JOIN incidents i ON ic.incident_id = i.id
      WHERE ic.developer_id = ?
      ${start_date && end_date ? 'AND i.created_at BETWEEN ? AND ?' : ''}
    `,
      start_date && end_date
        ? [req.params.id, start_date, end_date]
        : [req.params.id]
    );

    res.json({
      work_stats: stats,
      incident_stats: incidentStats,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
