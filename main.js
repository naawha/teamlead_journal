const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// Импорт API routes
const developersRoutes = require('./server/routes/developers');
const projectsRoutes = require('./server/routes/projects');
const workTasksRoutes = require('./server/routes/workTasks');
const incidentsRoutes = require('./server/routes/incidents');

let mainWindow;
let server;

function createWindow() {
  // Создаем Express сервер
  const expressApp = express();
  expressApp.use(cors());
  expressApp.use(bodyParser.json());

  // API Routes
  expressApp.use('/api/developers', developersRoutes);
  expressApp.use('/api/projects', projectsRoutes);
  expressApp.use('/api/work-tasks', workTasksRoutes);
  expressApp.use('/api/incidents', incidentsRoutes);

  // Запускаем сервер
  server = expressApp.listen(3001, () => {
    console.log('API Server running on port 3001');
  });

  // Создаем главное окно
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
    icon: path.join(__dirname, 'assets/icon.png'),
  });

  // Загружаем приложение
  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);

  // Открываем DevTools в режиме разработки
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Создаем меню
  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'Файл',
      submenu: [
        {
          label: 'Новый инцидент',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.send('menu-new-incident');
          },
        },
        {
          label: 'Новая задача',
          accelerator: 'CmdOrCtrl+T',
          click: () => {
            mainWindow.webContents.send('menu-new-task');
          },
        },
        { type: 'separator' },
        {
          label: 'Экспорт отчета',
          click: () => {
            mainWindow.webContents.send('menu-export-report');
          },
        },
        { type: 'separator' },
        {
          label: 'Выход',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: 'Вид',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Отчеты',
      submenu: [
        {
          label: 'Performance Review',
          click: () => {
            mainWindow.webContents.send('menu-performance-review');
          },
        },
        {
          label: 'Статистика инцидентов',
          click: () => {
            mainWindow.webContents.send('menu-incidents-stats');
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (server) {
    server.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Обработка закрытия приложения
app.on('before-quit', () => {
  if (server) {
    server.close();
  }
});
