// Фикстура с тестовыми данными для базы данных
const { format, subDays, subMonths } = require('date-fns');

// Текущая дата
const today = new Date();
const currentSeasonStart = new Date(
  today.getFullYear(),
  today.getMonth() - 2,
  1
);
const currentSeasonEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
const pastSeasonStart = new Date(
  today.getFullYear() - 1,
  today.getMonth() - 2,
  1
);
const pastSeasonEnd = new Date(
  today.getFullYear() - 1,
  today.getMonth() + 1,
  0
);

// Проекты (5 штук)
const projects = [
  { name: 'E-Commerce Platform', code: 'ECOM' },
  { name: 'Mobile Banking App', code: 'MBANK' },
  { name: 'Analytics Dashboard', code: 'ANALYT' },
  { name: 'CRM System', code: 'CRM' },
  { name: 'IoT Monitoring', code: 'IOT' },
];

// Разработчики (7 активных + 3 неактивных)
const developers = [
  {
    name: 'Александр Петров',
    email: 'alexander.petrov@company.com',
    position: 'Senior Developer',
    hire_date: '2022-03-15',
    is_active: true,
  },
  {
    name: 'Мария Сидорова',
    email: 'maria.sidorova@company.com',
    position: 'Frontend Developer',
    hire_date: '2021-09-01',
    is_active: true,
  },
  {
    name: 'Дмитрий Козлов',
    email: 'dmitry.kozlov@company.com',
    position: 'Backend Developer',
    hire_date: '2023-01-10',
    is_active: true,
  },
  {
    name: 'Анна Волкова',
    email: 'anna.volkova@company.com',
    position: 'Full Stack Developer',
    hire_date: '2022-11-20',
    is_active: true,
  },
  {
    name: 'Сергей Морозов',
    email: 'sergey.morozov@company.com',
    position: 'DevOps Engineer',
    hire_date: '2021-06-05',
    is_active: true,
  },
  {
    name: 'Елена Соколова',
    email: 'elena.sokolova@company.com',
    position: 'QA Engineer',
    hire_date: '2023-04-12',
    is_active: true,
  },
  {
    name: 'Игорь Лебедев',
    email: 'igor.lebedev@company.com',
    position: 'Tech Lead',
    hire_date: '2020-08-15',
    is_active: true,
  },
  {
    name: 'Владимир Иванов',
    email: 'vladimir.ivanov@company.com',
    position: 'Junior Developer',
    hire_date: '2023-08-01',
    is_active: false,
  },
  {
    name: 'Ольга Петрова',
    email: 'olga.petrova@company.com',
    position: 'UI/UX Designer',
    hire_date: '2022-05-10',
    is_active: false,
  },
  {
    name: 'Михаил Сидоров',
    email: 'mikhail.sidorov@company.com',
    position: 'Data Analyst',
    hire_date: '2023-02-15',
    is_active: false,
  },
];

// Сезоны
const seasons = [
  {
    id: '2025-2026',
    name: 'Сезон 2025-2026',
    start_date: format(currentSeasonStart, 'yyyy-MM-dd'),
    end_date: format(currentSeasonEnd, 'yyyy-MM-dd'),
    is_current: true,
  },
  {
    id: '2024-2025',
    name: 'Сезон 2024-2025',
    start_date: format(pastSeasonStart, 'yyyy-MM-dd'),
    end_date: format(pastSeasonEnd, 'yyyy-MM-dd'),
    is_current: false,
  },
];

// Размеры задач
const taskSizes = ['S', 'M', 'L', 'XL', 'XXL'];
const taskQualities = ['diamond', 'gold', 'silver', 'bronze', 'brown'];
const incidentScales = ['minor', 'medium', 'serious', 'critical'];

// Заголовки задач
const taskTitles = [
  'Реализация авторизации пользователей',
  'Оптимизация производительности базы данных',
  'Создание REST API для мобильного приложения',
  'Интеграция с платежными системами',
  'Разработка системы уведомлений',
  'Рефакторинг legacy кода',
  'Добавление многоязычности',
  'Создание админ-панели',
  'Оптимизация загрузки изображений',
  'Реализация поиска по сайту',
  'Настройка CI/CD пайплайна',
  'Создание системы логирования',
  'Добавление тестового покрытия',
  'Интеграция с внешними API',
  'Создание системы кэширования',
  'Реализация real-time уведомлений',
  'Оптимизация SEO',
  'Создание системы бэкапов',
  'Добавление аналитики',
  'Реализация системы ролей',
];

// Описания задач
const taskDescriptions = [
  'Реализация полного цикла авторизации с JWT токенами',
  'Оптимизация запросов и добавление индексов',
  'Создание RESTful API с документацией',
  'Интеграция с Stripe, PayPal и другими системами',
  'Система push и email уведомлений',
  'Улучшение архитектуры и читаемости кода',
  'Поддержка русского, английского и других языков',
  'Панель управления для администраторов',
  'Сжатие и lazy loading изображений',
  'Полнотекстовый поиск с фильтрами',
  'Автоматизация деплоя и тестирования',
  'Централизованное логирование ошибок',
  'Unit и интеграционные тесты',
  'Подключение к внешним сервисам',
  'Redis кэширование для ускорения',
  'WebSocket соединения для real-time',
  'Мета-теги и структурированные данные',
  'Автоматические бэкапы в облако',
  'Google Analytics и внутренняя аналитика',
  'Роли пользователей с разными правами',
];

// Описания инцидентов
const incidentDescriptions = [
  'Критическая ошибка в системе платежей',
  'Утечка памяти в production среде',
  'Недоступность API в течение 2 часов',
  'Некорректная обработка пользовательских данных',
  'Проблемы с производительностью базы данных',
  'Ошибка в алгоритме расчета бонусов',
  'Сбой в системе уведомлений',
  'Проблемы с загрузкой файлов',
  'Ошибка в системе авторизации',
  'Некорректная работа поиска',
  'Проблемы с кэшированием данных',
  'Ошибка в интеграции с внешним API',
  'Сбой в системе логирования',
  'Проблемы с отображением на мобильных устройствах',
  'Ошибка в системе отчетов',
];

// Функция для генерации случайного элемента из массива
const randomChoice = array => array[Math.floor(Math.random() * array.length)];

// Функция для генерации случайной даты в диапазоне
const randomDate = (start, end) => {
  const startTime = start.getTime();
  const endTime = end.getTime();
  const randomTime = startTime + Math.random() * (endTime - startTime);
  return new Date(randomTime);
};

// Генерация задач для текущего сезона (30 задач)
const currentSeasonTasks = [];
for (let i = 0; i < 30; i++) {
  const completionDate = randomDate(currentSeasonStart, today);
  currentSeasonTasks.push({
    completion_date: format(completionDate, 'yyyy-MM-dd'),
    developer_id: Math.floor(Math.random() * developers.length) + 1,
    project_id: Math.floor(Math.random() * projects.length) + 1,
    season_id: '2025-2026',
    size: randomChoice(taskSizes),
    quality: randomChoice(taskQualities),
    title: randomChoice(taskTitles),
    description: randomChoice(taskDescriptions),
    task_link: `https://github.com/company/task-${i + 1}`,
  });
}

// Генерация задач для прошлого сезона (150 задач)
const pastSeasonTasks = [];
for (let i = 0; i < 150; i++) {
  const completionDate = randomDate(pastSeasonStart, pastSeasonEnd);
  pastSeasonTasks.push({
    completion_date: format(completionDate, 'yyyy-MM-dd'),
    developer_id: Math.floor(Math.random() * developers.length) + 1,
    project_id: Math.floor(Math.random() * projects.length) + 1,
    season_id: '2024-2025',
    size: randomChoice(taskSizes),
    quality: randomChoice(taskQualities),
    title: randomChoice(taskTitles),
    description: randomChoice(taskDescriptions),
    task_link: `https://github.com/company/task-${i + 31}`,
  });
}

// Генерация инцидентов для текущего сезона (5 инцидентов)
const currentSeasonIncidents = [];
for (let i = 0; i < 5; i++) {
  const incidentDate = randomDate(currentSeasonStart, today);
  currentSeasonIncidents.push({
    date: format(incidentDate, 'yyyy-MM-dd'),
    developer_id: Math.floor(Math.random() * developers.length) + 1,
    project_id: Math.floor(Math.random() * projects.length) + 1,
    season_id: '2025-2026',
    scale: randomChoice(incidentScales),
    description: randomChoice(incidentDescriptions),
  });
}

// Генерация инцидентов для прошлого сезона (30 инцидентов)
const pastSeasonIncidents = [];
for (let i = 0; i < 30; i++) {
  const incidentDate = randomDate(pastSeasonStart, pastSeasonEnd);
  pastSeasonIncidents.push({
    date: format(incidentDate, 'yyyy-MM-dd'),
    developer_id: Math.floor(Math.random() * developers.length) + 1,
    project_id: Math.floor(Math.random() * projects.length) + 1,
    season_id: '2024-2025',
    scale: randomChoice(incidentScales),
    description: randomChoice(incidentDescriptions),
  });
}

// Объединяем все данные
const fixtureData = {
  projects,
  developers,
  seasons,
  work_tasks: [...currentSeasonTasks, ...pastSeasonTasks],
  incidents: [...currentSeasonIncidents, ...pastSeasonIncidents],
};

module.exports = fixtureData;
