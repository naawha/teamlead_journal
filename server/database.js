const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor() {
    const dbPath = path.join(__dirname, '../data/incidents.db');
    this.db = new sqlite3.Database(dbPath);
    this.init();
  }

  init() {
    // Создаем таблицы если их нет
    this.db.serialize(() => {
      // Таблица разработчиков
      this.db.run(`
        CREATE TABLE IF NOT EXISTS developers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE,
          position TEXT,
          hire_date DATE,
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Таблица проектов
      this.db.run(`
        CREATE TABLE IF NOT EXISTS projects (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          code TEXT,
          active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Таблица сезонов
      this.db.run(`
        CREATE TABLE IF NOT EXISTS seasons (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          start_date DATE NOT NULL,
          end_date DATE NOT NULL,
          is_current BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Таблица задач разработчиков
      this.db.run(`
        CREATE TABLE IF NOT EXISTS work_tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          completion_date DATE NOT NULL,
          developer_id INTEGER NOT NULL,
          project_id INTEGER NOT NULL,
          season_id TEXT NOT NULL,
          size TEXT CHECK(size IN ('S', 'M', 'L', 'XL', 'XXL')),
          quality TEXT CHECK(quality IN ('diamond', 'gold', 'silver', 'bronze', 'brown')),
          title TEXT NOT NULL,
          description TEXT,
          task_link TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (developer_id) REFERENCES developers (id),
          FOREIGN KEY (project_id) REFERENCES projects (id),
          FOREIGN KEY (season_id) REFERENCES seasons (id)
        )
      `);

      // Таблица инцидентов
      this.db.run(`
        CREATE TABLE IF NOT EXISTS incidents (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date DATE NOT NULL,
          developer_id INTEGER NOT NULL,
          project_id INTEGER NOT NULL,
          season_id TEXT NOT NULL,
          scale TEXT CHECK(scale IN ('minor', 'medium', 'serious', 'critical')),
          description TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (developer_id) REFERENCES developers (id),
          FOREIGN KEY (project_id) REFERENCES projects (id),
          FOREIGN KEY (season_id) REFERENCES seasons (id)
        )
      `);

      // Создаем индексы для производительности
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_work_tasks_developer ON work_tasks(developer_id)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_work_tasks_project ON work_tasks(project_id)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_work_tasks_season ON work_tasks(season_id)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_work_tasks_date ON work_tasks(completion_date)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_incidents_project ON incidents(project_id)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_incidents_developer ON incidents(developer_id)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_incidents_season ON incidents(season_id)`
      );
      this.db.run(
        `CREATE INDEX IF NOT EXISTS idx_incidents_date ON incidents(date)`
      );
    });
  }

  // Универсальный метод для выполнения запросов
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function (err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  // Получение одной записи
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Получение всех записей
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Перезагрузка соединения с базой данных
  reload() {
    return new Promise((resolve, reject) => {
      // Закрываем текущее соединение
      this.db.close(err => {
        if (err) {
          console.error('Error closing database:', err);
        }

        // Создаем новое соединение
        try {
          const dbPath = path.join(__dirname, '../data/incidents.db');
          this.db = new sqlite3.Database(dbPath);
          this.init();
          console.log('Database connection reloaded successfully');
          resolve();
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  // Закрытие соединения
  close() {
    return new Promise(resolve => {
      this.db.close(err => {
        if (err) {
          console.error('Error closing database:', err);
        }
        resolve();
      });
    });
  }
}

module.exports = new Database();
