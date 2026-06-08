# FlagForge Frontend

Frontend часть сервиса FlagForge.
Веб интерфейс для работы с проектами, окружениями, параметрами и SDK токенами.
Frontend работает отдельно от backend и использует HTTP API.

## Стек

- React
- TypeScript
- Vite
- React Router
- Axios

## Запуск

```bash
npm install
npm run dev
````

## .env

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Страницы

* `/` стартовая страница
* `/login` вход
* `/register` регистрация
* `/verify-email` подтверждение почты
* `/forgot-password` восстановление пароля
* `/reset-password` новый пароль
* `/dashboard` рабочая область

## Сборка

```bash
npm run build
```
