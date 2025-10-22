const express = require('express');
const router = express.Router();
const db = require('../database');

// Получить все задачи
router.get('/', async (req, res) => {
  try {
    const { developer_id, project_id, season_id } = req.query;

    let whereConditions = [];
    let params = [];

    if (developer_id) {
      whereConditions.push('wt.developer_id = ?');
      params.push(developer_id);
    }

    if (project_id) {
      whereConditions.push('wt.project_id = ?');
      params.push(project_id);
    }

    if (season_id) {
      whereConditions.push('wt.season_id = ?');
      params.push(season_id);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    const tasks = await db.all(
      `
      SELECT 
        wt.*,
        d.name as developer_name,
        p.name as project_name
      FROM work_tasks wt
      JOIN developers d ON wt.developer_id = d.id
      JOIN projects p ON wt.project_id = p.id
      ${whereClause}
      ORDER BY wt.completion_date DESC
    `,
      params
    );

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить задачу по ID
router.get('/:id', async (req, res) => {
  try {
    const task = await db.get(
      `
      SELECT 
        wt.*,
        d.name as developer_name,
        p.name as project_name
      FROM work_tasks wt
      JOIN developers d ON wt.developer_id = d.id
      JOIN projects p ON wt.project_id = p.id
      WHERE wt.id = ?
    `,
      [req.params.id]
    );

    if (!task) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать новую задачу
router.post('/', async (req, res) => {
  try {
    const {
      developer_id,
      project_id,
      season_id,
      title,
      description,
      size,
      quality,
      task_link,
      completion_date,
    } = req.body;

    const result = await db.run(
      `
      INSERT INTO work_tasks (
        developer_id, project_id, season_id, title, description,
        size, quality, task_link, completion_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        developer_id,
        project_id,
        season_id,
        title,
        description,
        size,
        quality,
        task_link,
        completion_date,
      ]
    );

    res.json({ id: result.id, message: 'Задача создана' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить задачу
router.put('/:id', async (req, res) => {
  try {
    const {
      title,
      description,
      size,
      quality,
      task_link,
      completion_date,
      developer_id,
      project_id,
      season_id,
    } = req.body;

    await db.run(
      `
      UPDATE work_tasks 
      SET title = ?, description = ?, size = ?,
          quality = ?, task_link = ?, completion_date = ?,
          developer_id = ?, project_id = ?, season_id = ?
      WHERE id = ?
    `,
      [
        title,
        description,
        size,
        quality,
        task_link,
        completion_date,
        developer_id,
        project_id,
        season_id,
        req.params.id,
      ]
    );

    res.json({ message: 'Задача обновлена' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить задачу
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM work_tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Задача удалена' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить статистику по задачам
router.get('/stats/overview', async (req, res) => {
  try {
    const { start_date, end_date, developer_id, project_id } = req.query;

    let whereConditions = [];
    let params = [];

    if (start_date && end_date) {
      whereConditions.push('wt.completion_date BETWEEN ? AND ?');
      params.push(start_date, end_date);
    }

    if (developer_id) {
      whereConditions.push('wt.developer_id = ?');
      params.push(developer_id);
    }

    if (project_id) {
      whereConditions.push('wt.project_id = ?');
      params.push(project_id);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    const stats = await db.get(
      `
      SELECT 
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN quality = 'gold' OR quality = 'diamond' THEN 1 END) as high_quality_tasks,
        COUNT(CASE WHEN quality = 'brown' THEN 1 END) as low_quality_tasks,
        COUNT(CASE WHEN size = 'XL' OR size = 'XXL' THEN 1 END) as complex_tasks
      FROM work_tasks wt
      ${whereClause}
    `,
      params
    );

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить статистику по разработчикам
router.get('/stats/by-developer', async (req, res) => {
  try {
    const { start_date, end_date, project_id } = req.query;

    let whereConditions = [];
    let params = [];

    if (start_date && end_date) {
      whereConditions.push('wt.completion_date BETWEEN ? AND ?');
      params.push(start_date, end_date);
    }

    if (project_id) {
      whereConditions.push('wt.project_id = ?');
      params.push(project_id);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    const developerStats = await db.all(
      `
      SELECT 
        d.id,
        d.name,
        COUNT(wt.id) as total_tasks,
        COUNT(CASE WHEN wt.quality = 'gold' OR wt.quality = 'diamond' THEN 1 END) as high_quality_tasks,
        COUNT(CASE WHEN wt.quality = 'brown' THEN 1 END) as low_quality_tasks,
        COUNT(CASE WHEN wt.size = 'XL' OR wt.size = 'XXL' THEN 1 END) as complex_tasks
      FROM developers d
      LEFT JOIN work_tasks wt ON d.id = wt.developer_id ${whereClause}
      GROUP BY d.id, d.name
      ORDER BY total_tasks DESC
    `,
      params
    );

    res.json(developerStats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить статистику по проектам
router.get('/stats/by-project', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let whereConditions = [];
    let params = [];

    if (start_date && end_date) {
      whereConditions.push('wt.completion_date BETWEEN ? AND ?');
      params.push(start_date, end_date);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    const projectStats = await db.all(
      `
      SELECT 
        p.id,
        p.name,
        COUNT(wt.id) as total_tasks,
        COUNT(CASE WHEN wt.quality = 'gold' OR wt.quality = 'diamond' THEN 1 END) as high_quality_tasks,
        COUNT(DISTINCT wt.developer_id) as developers_count
      FROM projects p
      LEFT JOIN work_tasks wt ON p.id = wt.project_id ${whereClause}
      GROUP BY p.id, p.name
      ORDER BY total_tasks DESC
    `,
      params
    );

    res.json(projectStats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
