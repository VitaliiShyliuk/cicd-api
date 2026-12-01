# ---- deps: усі залежності (потрібні для lint / test / build) ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# ---- build: перевірки + компіляція ----
# якщо lint або тести впадуть, docker build зупиниться і образ не збереться
FROM deps AS build
COPY . .
RUN npm run lint \
 && npm run test \
 && npm run build

# ---- prod-deps: тільки runtime-залежності ----
FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ---- runtime: фінальний образ ----
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

# міграції їдуть разом з образом, щоб Jenkins запускав їх з того ж образу
COPY migrate-mongo-config.js ./
COPY migrations ./migrations

USER node
EXPOSE 3000

# Docker сам перевіряє /health; статус видно в `docker ps` (healthy / unhealthy)
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://localhost:' + (process.env.PORT || 3000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/main"]
