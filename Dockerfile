FROM node:22-bookworm-slim AS web
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci --include=dev
COPY client/ ./
RUN npm run build

FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app
COPY package.json ./
COPY server/package.json server/package-lock.json ./server/
COPY server/prisma/schema.prisma ./server/prisma/schema.prisma
RUN npm --prefix server ci --omit=dev \
    && npm --prefix server run db:generate \
    && npm cache clean --force
COPY server/prisma/ ./server/prisma/
COPY server/src/ ./server/src/
COPY language-packs/ ./language-packs/
COPY --from=web /app/client/dist ./client/dist
USER node
CMD ["node", "server/src/index.js"]
