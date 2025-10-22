const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fixtureData = require('./fixtures/test-data');

// Путь к файлу базы данных
const dbPath = path.join(__dirname, 'data/incidents.db');

console.log('🔄 Загружаем тестовые данные в базу данных...');

// Создаем соединение с базой данных
const db = new sqlite3.Database(dbPath);

// Функция для выполнения SQL запроса
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

// Функция для вставки множественных записей
const insertMultiple = async (tableName, records, fields) => {
  console.log(
    `📝 Загружаем ${records.length} записей в таблицу ${tableName}...`
  );

  for (const record of records) {
    const placeholders = fields.map(() => '?').join(', ');
    const values = fields.map(field => record[field]);
    const sql = `INSERT INTO ${tableName} (${fields.join(', ')}) VALUES (${placeholders})`;

    try {
      await runQuery(sql, values);
    } catch (error) {
      console.error(
        `❌ Ошибка при вставке записи в ${tableName}:`,
        error.message
      );
      throw error;
    }
  }

  console.log(`✅ ${records.length} записей загружено в ${tableName}`);
};

// Основная функция загрузки
const loadFixture = async () => {
  try {
    console.log('🗑️  Очищаем существующие данные...');

    // Очищаем таблицы в правильном порядке (с учетом внешних ключей)
    await runQuery('DELETE FROM incidents');
    await runQuery('DELETE FROM work_tasks');
    await runQuery('DELETE FROM seasons');
    await runQuery('DELETE FROM projects');
    await runQuery('DELETE FROM developers');

    console.log('✅ Существующие данные очищены');

    // Загружаем проекты
    await insertMultiple('projects', fixtureData.projects, ['name', 'code']);

    // Загружаем разработчиков
    await insertMultiple('developers', fixtureData.developers, [
      'name',
      'email',
      'position',
      'hire_date',
      'is_active',
    ]);

    // Загружаем сезоны
    await insertMultiple('seasons', fixtureData.seasons, [
      'id',
      'name',
      'start_date',
      'end_date',
      'is_current',
    ]);

    // Загружаем задачи
    await insertMultiple('work_tasks', fixtureData.work_tasks, [
      'completion_date',
      'developer_id',
      'project_id',
      'season_id',
      'size',
      'quality',
      'title',
      'description',
      'task_link',
    ]);

    // Загружаем инциденты
    await insertMultiple('incidents', fixtureData.incidents, [
      'date',
      'developer_id',
      'project_id',
      'season_id',
      'scale',
      'description',
    ]);

    console.log('\n🎉 Тестовые данные успешно загружены!');
    console.log('📊 Статистика:');
    console.log(`   • Проекты: ${fixtureData.projects.length}`);
    console.log(`   • Разработчики: ${fixtureData.developers.length}`);
    console.log(`   • Сезоны: ${fixtureData.seasons.length}`);
    console.log(`   • Задачи: ${fixtureData.work_tasks.length}`);
    console.log(`   • Инциденты: ${fixtureData.incidents.length}`);
    console.log('\n✨ База данных готова к использованию!');
  } catch (error) {
    console.error('❌ Ошибка при загрузке фикстуры:', error.message);
    process.exit(1);
  } finally {
    db.close(err => {
      if (err) {
        console.error('❌ Ошибка закрытия базы данных:', err.message);
      } else {
        console.log('🔒 Соединение с базой данных закрыто');
        process.exit(0);
      }
    });
  }
};

// Запускаем загрузку
loadFixture();
