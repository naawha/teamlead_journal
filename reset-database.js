const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { spawn } = require('child_process');

// Путь к файлу базы данных
const dbPath = path.join(__dirname, 'data/incidents.db');

console.log('🔄 Начинаем пересоздание базы данных...');

// Удаляем существующий файл базы данных
if (fs.existsSync(dbPath)) {
  try {
    fs.unlinkSync(dbPath);
    console.log('✅ Старая база данных удалена');
  } catch (error) {
    console.error('❌ Ошибка при удалении старой базы данных:', error.message);
    process.exit(1);
  }
} else {
  console.log('ℹ️  Файл базы данных не найден, создаем новую');
}

// Создаем новую базу данных
const db = new sqlite3.Database(dbPath);

console.log('🔨 Создаем новую базу данных...');

db.serialize(() => {
  // Таблица разработчиков
  db.run(
    `
    CREATE TABLE developers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      position TEXT,
      hire_date DATE,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
    err => {
      if (err) {
        console.error('❌ Ошибка создания таблицы developers:', err.message);
      } else {
        console.log('✅ Таблица developers создана');
      }
    }
  );

  // Таблица проектов
  db.run(
    `
    CREATE TABLE projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
    err => {
      if (err) {
        console.error('❌ Ошибка создания таблицы projects:', err.message);
      } else {
        console.log('✅ Таблица projects создана');
      }
    }
  );

  // Таблица сезонов
  db.run(
    `
    CREATE TABLE seasons (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      is_current BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
    err => {
      if (err) {
        console.error('❌ Ошибка создания таблицы seasons:', err.message);
      } else {
        console.log('✅ Таблица seasons создана');
      }
    }
  );

  // Таблица задач разработчиков
  db.run(
    `
    CREATE TABLE work_tasks (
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
  `,
    err => {
      if (err) {
        console.error('❌ Ошибка создания таблицы work_tasks:', err.message);
      } else {
        console.log('✅ Таблица work_tasks создана');
      }
    }
  );

  // Таблица инцидентов
  db.run(
    `
    CREATE TABLE incidents (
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
  `,
    err => {
      if (err) {
        console.error('❌ Ошибка создания таблицы incidents:', err.message);
      } else {
        console.log('✅ Таблица incidents создана');
      }
    }
  );

  // Создаем индексы для производительности
  const indexes = [
    {
      name: 'idx_work_tasks_developer',
      sql: 'CREATE INDEX idx_work_tasks_developer ON work_tasks(developer_id)',
    },
    {
      name: 'idx_work_tasks_project',
      sql: 'CREATE INDEX idx_work_tasks_project ON work_tasks(project_id)',
    },
    {
      name: 'idx_work_tasks_season',
      sql: 'CREATE INDEX idx_work_tasks_season ON work_tasks(season_id)',
    },
    {
      name: 'idx_work_tasks_date',
      sql: 'CREATE INDEX idx_work_tasks_date ON work_tasks(completion_date)',
    },
    {
      name: 'idx_incidents_project',
      sql: 'CREATE INDEX idx_incidents_project ON incidents(project_id)',
    },
    {
      name: 'idx_incidents_developer',
      sql: 'CREATE INDEX idx_incidents_developer ON incidents(developer_id)',
    },
    {
      name: 'idx_incidents_season',
      sql: 'CREATE INDEX idx_incidents_season ON incidents(season_id)',
    },
    {
      name: 'idx_incidents_date',
      sql: 'CREATE INDEX idx_incidents_date ON incidents(date)',
    },
  ];

  indexes.forEach((index, i) => {
    db.run(index.sql, err => {
      if (err) {
        console.error(`❌ Ошибка создания индекса ${index.name}:`, err.message);
      } else {
        console.log(`✅ Индекс ${index.name} создан`);
      }

      // Проверяем, что это последний индекс
      if (i === indexes.length - 1) {
        console.log('\n🎉 База данных успешно пересоздана!');
        console.log(
          '📊 Созданы таблицы: developers, projects, seasons, work_tasks, incidents'
        );
        console.log('🔍 Созданы индексы для оптимизации производительности');
        console.log('\n✨ Готово к использованию!');

        db.close(err => {
          if (err) {
            console.error('❌ Ошибка закрытия базы данных:', err.message);
          } else {
            console.log('🔒 Соединение с базой данных закрыто');

            // Перезапускаем приложение
            console.log('\n🔄 Перезапускаем приложение...');
            restartApplication();
          }
        });
      }
    });
  });
});

// Функция для перезапуска приложения
function restartApplication() {
  console.log('🔄 Перезапускаем приложение...');

  // Запускаем приложение в фоновом режиме
  const appProcess = spawn('npm', ['start'], {
    detached: true,
    stdio: 'ignore',
    cwd: __dirname,
  });

  appProcess.unref();

  console.log('✅ Приложение перезапущено!');
  console.log('📱 Проверьте интерфейс - данные должны быть обновлены');

  // Завершаем текущий процесс
  setTimeout(() => {
    process.exit(0);
  }, 1000);
}
