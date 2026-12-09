FROM node:22-bookworm-slim AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./
COPY client/sweety/package.json client/sweety/package.json
COPY server/package.json server/package.json
RUN npm ci

FROM dependencies AS build

COPY . .
RUN npm run db:generate && npm run build -w @sweety/server

FROM build AS setup

CMD ["sh", "-c", "npm run db:deploy && npm run db:seed"]

FROM node:22-bookworm-slim AS production-dependencies

WORKDIR /app

COPY package.json package-lock.json ./
COPY client/sweety/package.json client/sweety/package.json
COPY server/package.json server/package.json
RUN npm ci --omit=dev

FROM node:22-bookworm-slim AS server

ENV NODE_ENV=production
WORKDIR /app

COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=build /app/server/dist ./server/dist
COPY server/package.json ./server/package.json

USER node
EXPOSE 3000

CMD ["node", "server/dist/index.js"]
