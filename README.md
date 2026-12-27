# Sobrevi-Travel-Trainer

See [DEPLOYMENT.md](DEPLOYMENT.md) for Railway setup and production AI configuration.

Language learning without learning the language, just enough to travel.

## Stack

- React + Vite frontend in `client/`
- Express API in `server/`
- PostgreSQL data model managed by Prisma in `server/prisma/`
- 36 travel sets in `language-packs/` with 100 entries each. Packs marked `unverified` still need native-speaker review.

## Local setup

1. Install the root tools and each app's dependencies:

   ```sh
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. Create `server/.env` from `server/.env.example`, set `DATABASE_URL` to your PostgreSQL database, and replace `JWT_SECRET` with a long random value. The `schema=sobrevi` URL setting keeps app tables separate from other tables in the same database.

   Level 3 and 4 prompts use the local Ollama server at `OLLAMA_BASE_URL` and `OLLAMA_MODEL` (defaults: `http://localhost:11434` and `qwen3:1.7b`).

3. Generate Prisma Client, apply the initial schema, and load the starter set:

   ```sh
   npm run db:generate
   cd server
   npx prisma migrate dev --name init
   cd ..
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
- `POST /api/auth/register` creates an account and signs it in. Body: `{ "email", "password", "displayName?" }`.
- `POST /api/auth/login` signs in with `{ "email", "password" }`; `POST /api/auth/logout` clears the session.
- `GET /api/me` returns the signed-in user; `GET /api/me/xp` returns the XP total and recent XP events.
- `GET /api/me/progress/:languageCode` returns words, statuses, levels, and introduction state. `PUT /api/me/progress/:languageCode/:studyItemId` updates a word with `{ "level": 1|2|3|4|5, "introduced": true, "attemptId": "unique-per-question", "finalReview": false }`.
- `POST /api/me/progress/es/:studyItemId/sentence` asks the configured local Ollama model for a level-3 sentence prompt.

Authentication uses Passport Local for email and password sign-in and Passport JWT for protected routes. Passwords are hashed, the JWT is held in an HTTP-only cookie, and logout invalidates existing tokens. Word progress is scoped by user and language. New words default to `NOT_LEARNED` without inserting progress rows for every account. The server saves progress, XP events and totals in one transaction. Completing a level awards 10 times its number in XP, including 50 XP for a successful final review. Initial placement and wrong answers earn nothing. Reuse the same attempt ID when retrying a save. The client grades answers and the server calculates XP from the stored level and reported transition.

Each study item has a stable numeric ID, English prompt, and target-language answer. The learn flow introduces ten new words at a time. Later rounds mix two review prompts for each new word, drawing reviews from any lower level. A correct answer moves a word up one level. Level 3 asks the configured local Ollama model to generate a target-language sentence. Level 4 shows a travel scene and asks Ollama for a sentence with four English gist choices. Learned is tracked as level 5. Learned words wait until all other words reach Learned, then get a final review round. A missed answer moves down one level and places the word at the end of that level’s queue.
