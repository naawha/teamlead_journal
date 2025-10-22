const fs = require('fs');
const path = require('path');

console.log('🔄 Перезагружаем соединение с базой данных...');

// Импортируем базу данных
const database = require('./server/database');

// Перезагружаем соединение
database
  .reload()
  .then(() => {
    console.log('✅ Соединение с базой данных перезагружено!');
    console.log('📱 Данные в интерфейсе должны обновиться');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Ошибка при перезагрузке базы данных:', error.message);
    process.exit(1);
  });
