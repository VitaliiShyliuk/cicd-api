# cicd-api

Мінімальний NestJS + MongoDB API для практики CI/CD у Jenkins: два середовища (`master` → production, `testing` → testing), міграції через `migrate-mongo`, healthcheck для smoke-тесту.

## Стек

- NestJS 11, `@nestjs/config` (валідація env на старті), `@nestjs/mongoose`
- `class-validator` / `class-transformer` + глобальний `ValidationPipe`
- Swagger на `/docs`
- `migrate-mongo` для міграцій
- ESLint 9 (flat config) + Prettier, Jest

## Змінні оточення

| Змінна      | Обовʼязкова | Приклад                                 |
|-------------|-------------|-----------------------------------------|
| `PORT`      | так         | `3000`                                  |
| `NODE_ENV`  | так         | `development` / `testing` / `production` / `test` |
| `MONGO_URI` | так         | `mongodb://localhost:27017/cicd-api`    |

Якщо щось відсутнє або невалідне, сервіс падає одразу при старті з описом помилки.

## Локальний запуск

```bash
cp .env.example .env
npm install
npm run migrate:up
npm run start:dev
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs

Mongo локально, якщо немає: `docker run -d --name mongo -p 27017:27017 mongo:7`

## Ендпоінти

| Метод  | Шлях         | Опис                                   |
|--------|--------------|----------------------------------------|
| GET    | `/health`    | `{ status, env, db }`, 503 якщо БД не підключена |
| GET    | `/users`     | список користувачів                    |
| POST   | `/users`     | створити (`email`, `name`)             |
| GET    | `/users/:id` | один користувач                        |
| PATCH  | `/users/:id` | часткове оновлення                     |
| DELETE | `/users/:id` | видалити (204)                         |

## Міграції

Конфіг `migrate-mongo-config.js` бере `MONGO_URI` з оточення, тож один і той самий код ганяє міграції і на testing, і на production. Mongoose `autoIndex` вимкнено: індекси створюються тільки міграціями.

```bash
npm run migrate:status   # статус
npm run migrate:up       # накатити всі нові
npm run migrate:down     # відкотити останню
npm run migrate:create -- add-user-role   # нова міграція
```

Перша міграція `20261201000000-create-users-email-unique-index.js` створює унікальний індекс `email_1`.

## Перевірки для CI

```bash
npm ci
npm run lint        # ESLint + Prettier
npm run typecheck   # tsc --noEmit
npm run build       # nest build
npm run test:ci     # unit-тести (UsersService, HealthController, env validation)
```

Будь-яка з цих команд з ненульовим кодом виходу зупиняє пайплайн до збірки Docker-образу.

## Docker

```bash
docker build -t cicd-api .
docker run --rm -p 3000:3000 -e PORT=3000 -e NODE_ENV=testing -e MONGO_URI=mongodb://host.docker.internal:27017/cicd-api cicd-api
# міграції з того ж образу:
docker run --rm -e MONGO_URI=... cicd-api npx migrate-mongo up -f migrate-mongo-config.js
```

## Jenkins

Pipeline налаштовані прямо в Jenkins UI (два джоби, тип **Pipeline**), у репозиторії `Jenkinsfile` немає.

| Джоб | Гілка | Запуск | Що робить |
|------|-------|--------|-----------|
| `cicd-api-testing` | `testing` | автоматично (Poll SCM) | build → push `vitaliishyliuk/cicd-api:testing` → міграції на `mongodb-test` → `api-test` (3001) → smoke `/health` |
| `cicd-api-prod` | `master` | вручну + approve | build → push `vitaliishyliuk/cicd-api:master` → міграції на `mongodb-prod` → `api-prod` (3000) → smoke `/health` |

Lint, тести й компіляція виконуються всередині `docker build` (див. `Dockerfile`), тож битий код не збирається в образ.

Інфраструктура (MongoDB, мережі `test-net` / `prod-net`, `.env.test` / `.env.prod`) — у репозиторії [cicd-infra](https://github.com/VitaliiShyliuk/cicd-infra).
