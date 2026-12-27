# Deploy on Railway

The root Dockerfile builds React and serves it through Express on the same domain. Railway reads railway.json, runs migrations and seeds before deployment, then checks /api/health. The runtime includes Prisma CLI and runs as the node user.

1. Create a Railway project from this GitHub repository. Keep the root directory at the repository root.
2. Add a PostgreSQL service.
3. Set DATABASE_URL on the app service to `${{Postgres.DATABASE_URL}}`. Adjust Postgres if the database service has a different name.
4. Set JWT_SECRET to a new random secret of at least 32 characters. Generate one locally with `openssl rand -hex 64`.
5. Generate a public domain. WEB_ORIGIN defaults to HTTPS followed by RAILWAY_PUBLIC_DOMAIN. For a custom domain, set WEB_ORIGIN to its HTTPS origin without a path.
6. Configure AI below and deploy.

The Dockerfile sets NODE_ENV=production. Railway supplies PORT. No build or start overrides are needed. The pre-deploy command is `npm run db:deploy`, which runs Prisma migrate deploy and seeds all 36 packs. Reseeding preserves libraries, recent sets, progress and XP. Signup currently enrolls new accounts in Spanish. Local accounts require a separate database transfer.

Keep credentials in Railway variables. The Docker build excludes local environment files.

## AI settings

For hosted chat completions, set AI_PROVIDER=openai, AI_BASE_URL to the provider's HTTPS base URL including /v1, AI_API_KEY to its server-side key, and AI_MODEL to the model identifier. OpenAI uses https://api.openai.com/v1. Choose a model supporting max_tokens, temperature and JSON object response_format. Other model APIs may require further adaptation.

For Ollama, set AI_PROVIDER=ollama, OLLAMA_BASE_URL to a reachable server, and OLLAMA_MODEL to an installed model. Railway cannot reach your computer through localhost. Use private networking for a separate Railway Ollama service.

AI_PROVIDER=disabled permits deployment without model credentials. Levels 3 and 4 remain unavailable until a provider is configured. Production defaults to disabled. Hosted generation can incur provider charges.

Generation is limited to 30 requests per user per minute per process. Login and signup share a limit of 30 attempts per IP per 15 minutes per process. Configure provider spending limits independently. Use a shared rate-limit store before scaling across several replicas.

## Verification

Run `node --test server/test/ai.test.js` from the repository root. The provider tests use mocked responses and spend no credits.

After deployment, check /api/health, reload /learn and /sets directly, then verify signup, login, logout, adding a set, progress, XP and AI questions. Production authentication uses a Secure, HttpOnly, SameSite=Lax host cookie and requires HTTPS in a browser. HTML is revalidated and fingerprinted assets are cached.

Preparation was checked using a fresh temporary PostgreSQL schema, repeat seeding, production-mode HTTP routes, authentication, XP and mocked AI providers. Docker was unavailable locally, so the image still needs its first Railway build. No live hosted AI request was made.

Railway references are [Docker builds](https://docs.railway.com/builds/dockerfiles), [pre-deploy commands](https://docs.railway.com/deployments/pre-deploy-command), and [public networking](https://docs.railway.com/networking/public-networking).

For CPU-hosted Ollama, generation waits at least 120 seconds for model warmup by default. Set AI_TIMEOUT_MS on the app service to override the request limit (1000–240000 milliseconds). Set OLLAMA_NUM_THREADS on the app service to match the CPU allocation of the Ollama service, for example 2 for two allocated vCPUs. The app passes this as num_thread. Set OLLAMA_KEEP_ALIVE=-1 on the Ollama service to retain a loaded model. The app leaves keep_alive unset so the server setting is respected. Keeping a model loaded consumes memory, and restarts still require loading it again.
