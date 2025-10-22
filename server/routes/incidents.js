const express = require('express');
const router = express.Router();
const db = require('../database');

// Получить все инциденты
router.get('/', async (req, res) => {
  try {
    const { developer_id, project_id, season_id } = req.query;

    let whereConditions = [];
    let params = [];

    if (developer_id) {
      whereConditions.push('i.developer_id = ?');
      params.push(developer_id);
    }

    if (project_id) {
      whereConditions.push('i.project_id = ?');
      params.push(project_id);
    }

    if (season_id) {
      whereConditions.push('i.season_id = ?');
      params.push(season_id);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    const incidents = await db.all(
      `
      SELECT 
        i.*,
        p.name as project_name,
        d.name as developer_name
      FROM incidents i
      LEFT JOIN projects p ON i.project_id = p.id
      LEFT JOIN developers d ON i.developer_id = d.id
      ${whereClause}
      ORDER BY i.date DESC
    `,
      params
    );

    res.json(incidents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить инцидент по ID
router.get('/:id', async (req, res) => {
  try {
    const incident = await db.get(
      `
      SELECT 
        i.*,
        p.name as project_name,
        d.name as developer_name
      FROM incidents i
      LEFT JOIN projects p ON i.project_id = p.id
      LEFT JOIN developers d ON i.developer_id = d.id
      WHERE i.id = ?
    `,
      [req.params.id]
    );

    if (!incident) {
      return res.status(404).json({ error: 'Инцидент не найден' });
    }

    res.json(incident);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать новый инцидент
router.post('/', async (req, res) => {
  try {
    const { developer_id, project_id, season_id, date, scale, description } =
      req.body;

    const result = await db.run(
      `
      INSERT INTO incidents (
        developer_id, project_id, season_id, date, scale, description
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `,
      [developer_id, project_id, season_id, date, scale, description]
    );

    res.json({ id: result.id, message: 'Инцидент создан' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить инцидент
router.put('/:id', async (req, res) => {
  try {
    const { developer_id, project_id, season_id, date, scale, description } =
      req.body;

    await db.run(
      `
      UPDATE incidents 
      SET developer_id = ?, project_id = ?, season_id = ?, date = ?,
          scale = ?, description = ?
      WHERE id = ?
    `,
      [
        developer_id,
        project_id,
        season_id,
        date,
        scale,
        description,
        req.params.id,
      ]
    );

    res.json({ message: 'Инцидент обновлен' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить инцидент
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM incidents WHERE id = ?', [req.params.id]);
    res.json({ message: 'Инцидент удален' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
