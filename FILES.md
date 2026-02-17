# Созданные файлы проекта MONOX Banking

## Структура проекта

```
cba/
├── README.md                    # Описание проекта
├── package.json                 # Зависимости проекта
├── vite.config.ts              # Конфигурация Vite
├── tsconfig.json               # Конфигурация TypeScript
├── index.html                  # HTML точка входа
│
├── public/                     # Публичные файлы
│   └── mockServiceWorker.js    # MSW Service Worker
│
└── src/                        # Исходный код
    ├── main.tsx                # Точка входа приложения
    ├── App.tsx                 # Главный компонент с роутингом
    ├── App.css                 # Стили приложения
    ├── index.css               # Глобальные стили
    │
    ├── components/             # Компоненты
    │   └── common/             # Общие компоненты
    │       ├── Button/
    │       │   ├── Button.tsx
    │       │   ├── Button.module.css
    │       │   └── index.ts
    │       └── Input/
    │           ├── Input.tsx
    │           ├── Input.module.css
    │           └── index.ts
    │
    ├── pages/                  # Страницы приложения
    │   ├── Login/
    │   │   ├── Login.tsx       # Страница логина с OTP
    │   │   └── Login.module.css
    │   └── Dashboard/
    │       ├── Dashboard.tsx   # Главная страница
    │       └── Dashboard.module.css
    │
    ├── services/               # Сервисы
    │   ├── api/               # API клиенты
    │   │   ├── client.ts      # Axios клиент
    │   │   └── auth.ts         # API авторизации
    │   └── mocks/              # MSW моки
    │       ├── handlers.ts     # Обработчики моков
    │       └── browser.ts      # Настройка MSW для браузера
    │
    ├── types/                  # TypeScript типы
    │   └── index.ts            # Все типы проекта
    │
    ├── constants/              # Константы
    │   ├── colors.ts           # Цвета MONOX
    │   └── index.ts            # Экспорт констант
    │
    ├── hooks/                  # Кастомные хуки (пусто)
    ├── store/                  # State management (пусто)
    ├── utils/                  # Утилиты (пусто)
    └── assets/                 # Ресурсы
```

## Основные файлы

### Конфигурация
- `package.json` - зависимости: react, react-dom, react-router-dom, axios, msw, typescript, vite
- `vite.config.ts` - конфигурация сборщика
- `tsconfig.json` - настройки TypeScript

### Точка входа
- `src/main.tsx` - инициализация приложения и MSW
- `src/App.tsx` - роутинг и защита маршрутов

### Компоненты
- `src/components/common/Button/` - кнопка с вариантами (primary, secondary, danger, outline)
- `src/components/common/Input/` - поле ввода с валидацией

### Страницы
- `src/pages/Login/Login.tsx` - страница входа с OTP
- `src/pages/Dashboard/Dashboard.tsx` - главная страница

### API и Моки
- `src/services/api/client.ts` - настроенный Axios клиент
- `src/services/api/auth.ts` - методы авторизации
- `src/services/mocks/handlers.ts` - моки всех API эндпоинтов

### Типы
- `src/types/index.ts` - все TypeScript интерфейсы (User, Account, Card, Transaction, etc.)

### Константы
- `src/constants/colors.ts` - цвета бренда MONOX (синий #0066CC, красный #CC0000)
- `src/constants/index.ts` - конфигурация (API_BASE_URL, AUTH_CONFIG)

## Тестовые данные

**Логин:**
- Username: `admin`
- Password: `admin`
- OTP: `000000`

## Запуск проекта

```bash
npm run dev
```

Приложение будет доступно по адресу, который покажет Vite (обычно http://localhost:5173)
