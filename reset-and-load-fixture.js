const { spawn } = require('child_process');
const path = require('path');

console.log('🔄 Сбрасываем базу данных и загружаем тестовые данные...');

// Функция для выполнения команды
const runCommand = (command, args = []) => {
  return new Promise((resolve, reject) => {
    console.log(`\n📋 Выполняем: ${command} ${args.join(' ')}`);

    const process = spawn(command, args, {
      cwd: __dirname,
      stdio: 'inherit',
      shell: true,
    });

    process.on('close', code => {
      if (code === 0) {
        console.log(`✅ Команда ${command} выполнена успешно`);
        resolve();
      } else {
        console.error(
          `❌ Команда ${command} завершилась с ошибкой (код: ${code})`
        );
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    process.on('error', error => {
      console.error(`❌ Ошибка выполнения команды ${command}:`, error.message);
      reject(error);
    });
  });
};

// Основная функция
const resetAndLoadFixture = async () => {
  try {
    // Сначала сбрасываем базу данных
    console.log('🗑️  Шаг 1: Сбрасываем базу данных...');
    await runCommand('npm', ['run', 'reset-db']);

    // Затем загружаем фикстуру
    console.log('\n📦 Шаг 2: Загружаем тестовые данные...');
    await runCommand('npm', ['run', 'load-fixture']);

    console.log(
      '\n🎉 Готово! База данных сброшена и заполнена тестовыми данными'
    );
    console.log('📊 Загружено:');
    console.log('   • 5 проектов');
    console.log('   • 7 разработчиков с русскими именами');
    console.log('   • 2 сезона (текущий и прошлый)');
    console.log('   • 180 задач (30 в текущем + 150 в прошлом сезоне)');
    console.log('   • 35 инцидентов (5 в текущем + 30 в прошлом сезоне)');
    console.log('\n✨ Приложение готово к тестированию!');
  } catch (error) {
    console.error('❌ Ошибка при выполнении операций:', error.message);
    process.exit(1);
  }
};

// Запускаем процесс
resetAndLoadFixture();
