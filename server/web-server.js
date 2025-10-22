const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// Импорт API routes
const developersRoutes = require('./routes/developers');
const projectsRoutes = require('./routes/projects');
const workTasksRoutes = require('./routes/workTasks');
const incidentsRoutes = require('./routes/incidents');
const seasonsRoutes = require('./routes/seasons');

// Создаем Express приложение
const app = express();

// Middleware
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);
app.use(bodyParser.json());

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// API Routes
app.use('/api/developers', developersRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/work-tasks', workTasksRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/seasons', seasonsRoutes);

// Статические файлы (если нужно)
app.use(express.static(path.join(__dirname, '../build')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Web server is running',
    timestamp: new Date().toISOString(),
  });
});

// Запускаем сервер
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🌐 Web server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints available at http://localhost:${PORT}/api/`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(
    '\n💡 Open your browser and go to http://localhost:3000 to use the application'
  );
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Web server shutting down...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Web server shutting down...');
  process.exit(0);
});
