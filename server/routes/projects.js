const express = require('express');
const router = express.Router();
const db = require('../database');

// Получить все проекты
router.get('/', async (req, res) => {
  try {
    const projects = await db.all(`
      SELECT 
        p.*,
        COUNT(DISTINCT wt.developer_id) as developers_count,
        COUNT(wt.id) as total_tasks
      FROM projects p
      LEFT JOIN work_tasks wt ON p.id = wt.project_id
      GROUP BY p.id
      ORDER BY p.name
    `);
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить проект по ID
router.get('/:id', async (req, res) => {
  try {
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [
      req.params.id,
    ]);

    if (!project) {
      return res.status(404).json({ error: 'Проект не найден' });
    }

    // Получаем статистику проекта
    const stats = await db.get(
      `
      SELECT 
        COUNT(wt.id) as total_tasks,
        COUNT(CASE WHEN wt.quality = 'gold' OR wt.quality = 'diamond' THEN 1 END) as high_quality_tasks,
        COUNT(DISTINCT wt.developer_id) as developers_count
      FROM work_tasks wt
      WHERE wt.project_id = ?
    `,
      [req.params.id]
    );

    // Получаем инциденты проекта
    const incidents = await db.all(
      `
      SELECT i.*, d.name as assigned_developer_name
      FROM incidents i
      LEFT JOIN developers d ON i.assigned_to = d.id
      WHERE i.project_id = ?
      ORDER BY i.created_at DESC
    `,
      [req.params.id]
    );

    res.json({
      ...project,
      stats,
      incidents,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать новый проект
router.post('/', async (req, res) => {
  try {
    const { name, code, active } = req.body;

    const result = await db.run(
      `
      INSERT INTO projects (name, code, active)
      VALUES (?, ?, ?)
    `,
      [name, code, active !== false]
    );

    res.json({ id: result.id, message: 'Проект создан' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить проект
router.put('/:id', async (req, res) => {
  try {
    const { name, code, active } = req.body;

    await db.run(
      `
      UPDATE projects 
      SET name = ?, code = ?, active = ?
      WHERE id = ?
    `,
      [name, code, active, req.params.id]
    );

    res.json({ message: 'Проект обновлен' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить проект
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Проект удален' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
