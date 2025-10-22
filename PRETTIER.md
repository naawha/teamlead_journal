# 🎨 Prettier Configuration

Prettier настроен для автоматического форматирования кода в проекте.

## 📋 Доступные команды

### Форматирование кода

```bash
# Отформатировать весь проект
npm run format

# Проверить форматирование без изменений
npm run format:check

# Отформатировать только staged файлы
npm run format:staged
```

### Автоматическое форматирование

- **Pre-commit hook** - автоматически форматирует код перед коммитом
- **Lint-staged** - форматирует только измененные файлы

## ⚙️ Конфигурация

### Настройки (.prettierrc)

- **Semicolons**: включены
- **Quotes**: одинарные кавычки
- **Trailing commas**: ES5
- **Print width**: 80 символов
- **Tab width**: 2 пробела
- **Arrow parens**: избегать скобок когда возможно

### Игнорируемые файлы (.prettierignore)

- `node_modules/`
- `build/`, `dist/`
- `data/`, `*.db`, `*.sqlite`
- `*.log`
- `package-lock.json`, `yarn.lock`

## 🔧 Интеграция с IDE

### VS Code

Установите расширение "Prettier - Code formatter" и добавьте в settings.json:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

### WebStorm/IntelliJ

1. Settings → Languages & Frameworks → JavaScript → Prettier
2. Включите "On 'Reformat Code' action"
3. Включите "On save"

## 📁 Структура файлов

```
├── .prettierrc          # Конфигурация Prettier
├── .prettierignore      # Игнорируемые файлы
├── .husky/              # Git hooks
│   └── pre-commit       # Pre-commit hook
└── package.json         # Команды и lint-staged
```

## 🚀 Использование

1. **Ручное форматирование:**

   ```bash
   npm run format
   ```

2. **Проверка форматирования:**

   ```bash
   npm run format:check
   ```

3. **Автоматическое форматирование при коммите:**
   - Просто делайте `git commit` как обычно
   - Prettier автоматически отформатирует staged файлы

## 💡 Советы

- Всегда запускайте `npm run format` перед коммитом
- Используйте `npm run format:check` в CI/CD
- Настройте IDE для автоматического форматирования при сохранении
- Pre-commit hook предотвратит коммит неотформатированного кода
