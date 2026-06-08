# FlagForge API

Backend часть сервиса FlagForge.
API отвечает за:
- авторизацию пользователей
- проекты и окружения
- параметры и feature flags
- SDK токены
- выдачу значений для SDK
- подтверждение почты и восстановление пароля

Используется вместе с frontend приложением и SDK библиотеками.

## Стек

- FastAPI
- SQLAlchemy async
- PostgreSQL
- Alembic
- JWT
- SQLAdmin
- Resend
## Запуск

```bash
pip install -r requirements.txt
fastapi dev app/main.py
```

## .env

```env
DB_NAME=
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=

JWT_SECRET_KEY=

ADMIN_USERNAME=
ADMIN_PASSWORD=

RESEND_API_KEY=
EMAIL_FROM=

FRONTEND_URL=http://localhost:5173
```

## Миграции

```bash
alembic revision --autogenerate -m "message"
alembic upgrade head
```

## Админка

```text
/admin
```
