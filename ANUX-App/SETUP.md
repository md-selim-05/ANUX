# ANUX Setup, Deployment, and Maintenance Guide

This guide covers the complete setup for ANUX: prerequisites, API credentials, PostgreSQL, local development, Docker, deployment, troubleshooting, and routine maintenance.

## 1. What you need

- Git and Node.js 22 or later with npm.
- Docker Engine and the Docker Compose plugin if you want to use the Docker setup.
- A PostgreSQL database. Docker Compose can run one for development; otherwise use a local or managed PostgreSQL instance.
- API credentials for the features you intend to use (see [API keys and environment variables](#3-api-keys-and-environment-variables)).

ANUX uses Next.js, Prisma, and PostgreSQL. Prisma's database schema is in [`prisma/schema.prisma`](./prisma/schema.prisma), and checked-in migrations are in [`prisma/migrations`](./prisma/migrations).

## 2. Get the project

Open a terminal in the project directory:

```bash
cd ANUX-App
```

If you have not cloned the project yet, clone its repository first and then change into the directory containing `package.json`.

## 3. API keys and environment variables

ANUX reads server-side configuration from environment files. The repository provides:

- [`.env.example`](./.env.example) for running the Next.js app directly on your computer.
- [`.env.docker.example`](./.env.docker.example) for running the app and PostgreSQL with Docker Compose.

Copy the template for the setup you plan to use, then edit the copy:

```bash
# Local app
cp .env.example .env

# Docker Compose
cp .env.docker.example .env.docker
```

Do not commit `.env` or `.env.docker`. These files are ignored by Git. Never put server API keys in a variable prefixed with `NEXT_PUBLIC_`, paste them into source code, or share them in screenshots or issue reports.

### Environment variable reference

| Variable | Required for | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | All app features | PostgreSQL connection used by Prisma. |
| `NEXTAUTH_URL` | Sign-in and authentication | Canonical app URL. Use `http://localhost:3000` for local development and the public HTTPS URL in production. |
| `NEXTAUTH_SECRET` | Sign-in and authentication | Secret used to sign and verify authentication tokens. Generate a long, unique value; do not reuse a sample or commit it. |
| `RESEND_API_KEY` | Account email flows | Sends signup verification and password-reset emails using Resend. |
| `GROQ_API_KEY` | AI learning plans | Lets the server generate learning plans using Groq. |
| `GROQ_MODEL` | Optional | Pins a Groq chat model. Leave blank to let the app discover a suitable model. |
| `JUDGE0_BATCH_API_BATCH_LINK` | Code execution | Judge0 batch-submissions endpoint used to run code against test cases. |
| `JUDGE0_BATCH_API_KEY` | Code execution | API key for the Judge0 endpoint. |
| `GEMINI_API_KEY` | Optional AI code assistant | Enables the problem-page AI assistant. |
| `POSTGRES_USER` | Docker PostgreSQL service | PostgreSQL username for the Compose database. |
| `POSTGRES_PASSWORD` | Docker PostgreSQL service | PostgreSQL password. Replace the example value with a strong, unique password. |
| `POSTGRES_DB` | Docker PostgreSQL service | Name of the Compose database. |

Get each provider credential from that provider's official account/dashboard. Configure the Judge0 endpoint and key for the Judge0 service you use; the endpoint should be its batch-submissions endpoint. Provider account plans, quotas, and availability can change, so consult the provider's current documentation.

The app's signup and password-reset flows require Resend. Groq is needed only for generating learning plans; Judge0 is needed only to execute submissions; Gemini is optional. The app can start without optional provider keys, but those specific features will not work until configured.

### Database URL formats

Use the URL appropriate to where the app process runs:

- App running directly on your computer, PostgreSQL running in Docker or locally: `postgresql://USER:PASSWORD@127.0.0.1:5432/DATABASE?schema=public`
- App running in Docker Compose: `postgresql://USER:PASSWORD@postgres:5432/DATABASE?schema=public`
- Managed PostgreSQL: use the provider's connection URL and required SSL options.

The hostname `postgres` is the Compose service name and works from the app container, not from your computer's host shell. For local app development with a Compose database, set `.env`'s `DATABASE_URL` to `127.0.0.1` and make its username, password, and database match `.env.docker`.

If your database username or password contains URL-reserved characters, percent-encode those characters in `DATABASE_URL`.

Generate a strong NextAuth secret in a terminal:

```bash
openssl rand -base64 32
```

Put the generated output in `NEXTAUTH_SECRET` in the relevant environment file. Keep the same secret across app restarts and all instances in one deployment; changing it invalidates existing sessions.

## 4. Recommended setup: Docker Compose

Docker Compose starts PostgreSQL with a persistent data volume, waits for the database health check, builds the app image, applies migrations, and starts the web app.

1. Copy and edit the Docker environment file:

   ```bash
   cp .env.docker.example .env.docker
   ```

2. Set a strong `POSTGRES_PASSWORD` and `NEXTAUTH_SECRET`. Add the provider API keys required for the features you want. Keep the `DATABASE_URL` hostname as `postgres` so the app container reaches the database service.

3. Build and start the services:

   ```bash
   docker compose up --build
   ```

4. Open [http://localhost:3000](http://localhost:3000). The first start builds the image and applies the committed Prisma migrations.

To run the services in the background:

```bash
docker compose up --build -d
docker compose ps
```

To follow logs:

```bash
docker compose logs -f app postgres
```

To stop the services without deleting database data:

```bash
docker compose down
```

The `postgres_data` volume survives `docker compose down` and container rebuilds. **Do not use `docker compose down -v` unless you intentionally want to permanently delete the Compose database volume and all data in it.**

## 5. Local development with PostgreSQL

This setup runs Next.js on your computer while PostgreSQL can run in Docker or be installed separately.

1. Copy both templates:

   ```bash
   cp .env.example .env
   cp .env.docker.example .env.docker
   ```

2. Edit `.env.docker`. Set a strong `POSTGRES_PASSWORD`. It supplies the database service's username, password, and database name.

3. In `.env`, set `DATABASE_URL` to use `127.0.0.1` and the same database credentials as `.env.docker`. Set `NEXTAUTH_SECRET` and `NEXTAUTH_URL`. Add provider keys as needed.

4. Start only the database:

   ```bash
   docker compose up -d postgres
   docker compose ps
   ```

   Wait until the `postgres` service reports healthy before proceeding.

5. Install dependencies, generate Prisma Client, and apply migrations:

   ```bash
   npm ci
   npm run db:generate
   npm run db:migrate
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000). Stop the app with `Ctrl+C`; stop the database with `docker compose stop postgres` when you no longer need it.

If you use a PostgreSQL installation other than the Compose service, start it yourself and ensure its host, port, user, password, and database match `.env`.

## 6. Database and Prisma workflow

The database schema is managed by Prisma. The current schema includes users, problems, submissions, and shared solutions. The initial migration creates the schema; it does not automatically populate the app with problem content.

Common commands:

```bash
# Generate Prisma Client after installing dependencies or changing the Prisma schema
npm run db:generate

# Apply checked-in migrations to the configured database
npm run db:migrate
```

When developing a schema change, create a migration and regenerate Prisma Client:

```bash
npx prisma migrate dev --name describe_the_change
npm run db:generate
```

Review and commit the generated migration along with the schema change. In staging and production, apply committed migrations with `npm run db:migrate`; do not use `prisma migrate dev` against a production database. Back up important data before applying production migrations.

## 7. Run checks and build for production

Available package scripts are defined in [`package.json`](./package.json). Run the lint check and production build with:

```bash
npm run lint
npm run build
```

For a local production-mode smoke test, first configure `.env`, ensure PostgreSQL is available, and apply migrations. Then run:

```bash
npm run start
```

The app listens on port 3000 by default.

## 8. Production deployment

Deploy to a Node.js host or container platform that supports the project's Next.js version. Use a managed PostgreSQL database for production unless you have an operational reason to manage PostgreSQL yourself.

Before making the app available:

1. Set the production environment variables in the hosting provider's secret/environment settings. Do not upload development `.env` files.
2. Set `DATABASE_URL` to the production PostgreSQL URL and configure any required SSL parameters according to the database provider.
3. Set `NEXTAUTH_URL` to the public HTTPS origin and create a unique, strong `NEXTAUTH_SECRET`.
4. Add Resend, Groq, Judge0, and Gemini credentials according to the features you will offer.
5. Ensure your Resend setup is authorized to send the account emails used by the app. The current email helpers use Resend's onboarding sender; configure a verified sender/domain before relying on production email delivery.
6. Build and deploy the app. Apply Prisma migrations with `npm run db:migrate` before serving traffic. The Docker Compose app startup command already applies migrations before starting Next.js.
7. Verify sign-in, signup email delivery, database reads/writes, and each configured provider-backed feature.

Keep secrets private, limit access to the production environment, and rotate credentials if they may have been exposed. Avoid printing environment values in logs or support requests.

## 9. Backups and maintenance

### Database backups

Back up the database regularly and store backups outside the database host. For the default Compose database settings, create a PostgreSQL dump with:

```bash
docker compose exec -T postgres pg_dump -U anux anux > anux-backup.sql
```

For a managed PostgreSQL instance, use its recommended backup/export process. Encrypt backups and restrict access because they contain user data.

Restore only after choosing the correct target database and checking the backup. For a Compose database with the default credentials, a restore can be performed with:

```bash
docker compose exec -T postgres psql -U anux -d anux < anux-backup.sql
```

Do not restore over a live database without a deliberate recovery plan. Confirm the backup can be restored periodically.

### Routine upkeep

- Keep the Node.js version and dependencies current; review dependency updates before deploying them.
- Run `npm run lint` and `npm run build` before releases.
- Review app and database logs for failed requests, database connectivity, and provider/API errors.
- Monitor PostgreSQL disk usage and provider quotas.
- Back up production data before migrations and verify backups regularly.
- Rotate API credentials if access changes or a key is exposed; update the deployment environment and restart/redeploy the app.
- Keep development, staging, and production databases and credentials separate.

## 10. Troubleshooting

| Symptom | Checks |
| --- | --- |
| `Can't reach database server` | Confirm PostgreSQL is running and healthy. For the app container use host `postgres`; for a host-run app use `127.0.0.1`. Check port, database name, and credentials. |
| Prisma reports a missing table or schema | Confirm `DATABASE_URL` points to the intended database, then run `npm run db:migrate`. |
| Signup or password-reset email fails | Confirm `RESEND_API_KEY` is set in the app environment, and check Resend's sender/domain setup and account logs. Restart the app after changing environment values. |
| Learning plan cannot be generated | Confirm `GROQ_API_KEY` is set and valid. If `GROQ_MODEL` is set, verify that model is available for the key; otherwise leave it blank for model discovery. |
| Code execution is unavailable | Confirm both Judge0 variables are configured for the same provider endpoint/account and that the endpoint is the batch API URL. |
| AI code assistant is unavailable | Set `GEMINI_API_KEY` in the app's server environment. It is optional and unrelated to learning-plan generation. |
| Docker app exits during startup | Run `docker compose logs app postgres`; verify the database health check succeeds and required environment values are present. |
| Changes to environment variables have no effect | Restart the local server or recreate/restart the app container so it reads the updated environment. |
| Newly created database has no coding problems | The migrations create tables but do not seed problem records. Add problem content through the project's authorized data-management workflow. |

## 11. Project references

- [README.md](./README.md) — project overview and feature summary.
- [API documentation](./src/app/api/readme.md) — API endpoint notes.
- [Prisma schema](./prisma/schema.prisma) — database models and relations.
- [Docker Compose configuration](./compose.yaml) — app and PostgreSQL services.
- [Environment template for local development](./.env.example).
- [Environment template for Docker Compose](./.env.docker.example).
