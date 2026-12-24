# Sobrevi-Travel-Trainer

Language learning without learning the language, just enough to travel.

## Stack

- React + Vite frontend in `client/`
- Express API in `server/`
- PostgreSQL data model managed by Prisma in `server/prisma/`
- Starter English–Spanish study set in `study-set.json`

## Local setup

1. Install the root tools and each app's dependencies:

   ```sh
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. Create `server/.env` from `server/.env.example` and set `DATABASE_URL` to your PostgreSQL database.

3. Generate Prisma Client, apply the initial schema, and load the starter set:

   ```sh
   npm run db:generate
   npm run db:migrate -- --name init
   npm run db:seed
   ```

4. Start the API and frontend together:

   ```sh
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:3001`. Vite proxies `/api` requests to Express.

## API

- `GET /api/health` checks the API and database connection.
- `GET /api/study-sets` lists study sets.
- `GET /api/study-sets/:slug/items` returns a set and its prompts. The starter slug is `travel-spanish-basics`.

Each study item has a stable numeric ID, English prompt, and Spanish answer. Optional sentence fields are in the Prisma schema for the third practice stage when sentence examples are ready.
