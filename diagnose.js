// Используем встроенный fetch Node.js (версия 18+)

console.log('🔍 Диагностика подключения к API...\n');

async function diagnose() {
  try {
    // Проверяем health endpoint
    console.log('1. Проверяем health endpoint...');
    const healthResponse = await fetch('http://localhost:3001/api/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);

    // Проверяем developers endpoint
    console.log('\n2. Проверяем developers endpoint...');
    const developersResponse = await fetch(
      'http://localhost:3001/api/developers'
    );
    const developersData = await developersResponse.json();
    console.log(`✅ Developers: ${developersData.length} записей`);
    if (developersData.length > 0) {
      console.log('   Первый разработчик:', developersData[0].name);
    }

    // Проверяем projects endpoint
    console.log('\n3. Проверяем projects endpoint...');
    const projectsResponse = await fetch('http://localhost:3001/api/projects');
    const projectsData = await projectsResponse.json();
    console.log(`✅ Projects: ${projectsData.length} записей`);
    if (projectsData.length > 0) {
      console.log('   Первый проект:', projectsData[0].name);
    }

    // Проверяем work-tasks endpoint
    console.log('\n4. Проверяем work-tasks endpoint...');
    const tasksResponse = await fetch('http://localhost:3001/api/work-tasks');
    const tasksData = await tasksResponse.json();
    console.log(`✅ Work tasks: ${tasksData.length} записей`);

    // Проверяем incidents endpoint
    console.log('\n5. Проверяем incidents endpoint...');
    const incidentsResponse = await fetch(
      'http://localhost:3001/api/incidents'
    );
    const incidentsData = await incidentsResponse.json();
    console.log(`✅ Incidents: ${incidentsData.length} записей`);

    console.log('\n🎉 Все API endpoints работают корректно!');
    console.log('\n💡 Если в браузере пустые данные, проверьте:');
    console.log('   - Откройте DevTools (F12)');
    console.log('   - Перейдите на вкладку Console');
    console.log('   - Обновите страницу');
    console.log('   - Посмотрите на ошибки в консоли');
  } catch (error) {
    console.error('❌ Ошибка при диагностике:', error.message);
    console.log('\n🔧 Возможные решения:');
    console.log('   1. Убедитесь, что API сервер запущен: npm run api');
    console.log('   2. Проверьте, что порт 3001 не занят');
    console.log('   3. Перезапустите API сервер');
  }
}

diagnose();
