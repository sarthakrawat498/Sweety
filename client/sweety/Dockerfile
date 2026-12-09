FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY client/sweety/package.json client/sweety/package.json
COPY server/package.json server/package.json
RUN npm ci

COPY client/sweety client/sweety
RUN npm run build -w @sweety/client

FROM nginx:1.27-alpine AS web

COPY client/sweety/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/sweety/dist /usr/share/nginx/html

EXPOSE 80
