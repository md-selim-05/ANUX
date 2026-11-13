# ANUX

**Learn with a plan. Practice with purpose. Track your progress.**

ANUX is a learning and coding-practice platform for developers. Create an AI-generated learning roadmap, work through coding challenges in an in-browser editor, and keep your learning activity and shared solutions together.

**Live application:** [https://anux-8a2t.onrender.com](https://anux-8a2t.onrender.com)

> The live app currently runs on Render's free web-service and PostgreSQL plans. Free services can spin down when idle, and the free database is temporary and expires after 30 days. A new database starts without coding challenges; problem data must be added separately.

## Architecture

```mermaid
flowchart LR
    Browser[Browser: Next.js and React UI] --> App[Next.js application]
    App --> Routes[API route handlers]
    Routes --> Auth[NextAuth credentials and JWT]
    Routes --> Prisma[Prisma ORM]
    Prisma --> DB[(PostgreSQL)]
    Routes --> Groq[Groq: learning plans]
    Routes --> Judge0[Judge0: code execution]
    Routes --> Gemini[Gemini: optional code assistant]
    Routes --> Resend[Resend: account emails]
```

The application is a Next.js full-stack app: React pages and components render the user interface, while Next.js API routes handle server-side operations. Prisma accesses PostgreSQL. Provider credentials are read by the server and should never be exposed in browser code.

### Main project areas

| Path | Responsibility |
| --- | --- |
| [`ANUX-App/src/app`](./ANUX-App/src/app) | Next.js routes, pages, layouts, and API route handlers. |
| [`ANUX-App/src/components`](./ANUX-App/src/components) | Shared UI, code editor, problem views, and learning dashboard. |
| [`ANUX-App/src/lib`](./ANUX-App/src/lib) | Prisma client, authentication-related helpers, email client, and Judge0 integration. |
| [`ANUX-App/src/schemas`](./ANUX-App/src/schemas) | Request and form validation schemas. |
| [`ANUX-App/prisma/schema.prisma`](./ANUX-App/prisma/schema.prisma) | PostgreSQL data models and relations. |
| [`ANUX-App/prisma/migrations`](./ANUX-App/prisma/migrations) | Versioned database migrations. |
| [`ANUX-App/compose.yaml`](./ANUX-App/compose.yaml) | Local Docker Compose app and PostgreSQL services. |
| [`ANUX-App/Dockerfile`](./ANUX-App/Dockerfile) | Production container build and startup commands. |

## Features

- **Personal learning plans:** Generate a roadmap from a learning goal using Groq.
- **Coding practice:** Browse challenges and edit code in Monaco.
- **Remote code execution:** Run and submit C, C++, Java, JavaScript, and Python solutions through Judge0.
- **Progress tracking:** Keep track of solved problems, submissions, and roadmap progress.
- **Community solutions:** Write and browse explanations and code using a Markdown editor.
- **Authentication and email verification:** Sign up and manage accounts with NextAuth credentials authentication and Resend email delivery.
- **Optional AI code assistant:** Get code-related guidance using Gemini.

## Technology

- Next.js and React
- JavaScript
- PostgreSQL and Prisma
- NextAuth
- Monaco Editor
- Groq, Judge0, Resend, and optional Gemini
- Docker and Docker Compose

## Get started locally

See the detailed [setup, deployment, and maintenance guide](./ANUX_SETUP_GUIDE.md) for prerequisites, environment variables, database setup, Docker instructions, migrations, deployment, backups, and troubleshooting.

### Docker Compose (recommended)

Run these commands from the app directory:

```bash
cd ANUX-App
cp .env.docker.example .env.docker
```

Edit `.env.docker` before starting:

- Set a strong `POSTGRES_PASSWORD`.
- Generate and set a unique `NEXTAUTH_SECRET`.
- Set the provider keys for the features you need.
- Keep the database host in `DATABASE_URL` as `postgres` for Compose networking.

Then build and start the app and database:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). Stop the services with `docker compose down`. This keeps the PostgreSQL volume. Running `docker compose down -v` deletes that volume and its database contents.

### Local Node.js development

Use Node.js 22 or later. From the app directory:

```bash
cd ANUX-App
cp .env.example .env
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

Configure PostgreSQL and the required values in `.env` first. The database must be running before the migration command. If using the Compose database while running Next.js on your host, start it with `docker compose up -d postgres` and use `127.0.0.1` as the database host in `.env`.

The app is available at [http://localhost:3000](http://localhost:3000).

## Environment variables

Keep secrets in local environment files or your deployment provider's secret manager. Never commit real credentials or expose private API keys with a `NEXT_PUBLIC_` prefix.

| Variable | Used for | Notes |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL | Prisma connection URL. Use `postgres` as the hostname inside Docker Compose; use the provider's internal URL for a same-region hosted app and database. |
| `NEXTAUTH_URL` | Authentication | Local URL during development; public HTTPS app URL in production. |
| `NEXTAUTH_SECRET` | Authentication | A strong, unique secret. Keep it private and stable across app restarts. |
| `RESEND_API_KEY` | Signup and password-reset emails | Required for account email flows. Configure an authorized sender for production. |
| `GROQ_API_KEY` | AI learning plans | Required to generate learning plans. |
| `GROQ_MODEL` | AI learning plans | Optional model override; leave blank to allow model discovery. |
| `JUDGE0_BATCH_API_BATCH_LINK` | Code execution | Judge0 batch-submissions endpoint. |
| `JUDGE0_BATCH_API_KEY` | Code execution | Credential for the configured Judge0 service. |
| `GEMINI_API_KEY` | AI code assistant | Optional; enables the problem-page assistant. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Compose PostgreSQL | Used by the local Compose database service. |

The example environment files contain placeholders, not usable production credentials:

- [Local development template](./ANUX-App/.env.example)
- [Docker Compose template](./ANUX-App/.env.docker.example)

## Database and challenge data

The database schema is defined in Prisma, and the app applies checked-in migrations during startup in the Docker deployment. The migrations create the data structure; **they do not seed coding challenges**. Consequently, a newly created database will have no Practice problems until problem records are added through the application's authorized admin workflow or another approved data-loading process.

For schema changes during development, create a Prisma migration and commit it with the schema change:

```bash
cd ANUX-App
npx prisma migrate dev --name describe_the_change
npm run db:generate
```

Use `npm run db:migrate` to apply committed migrations to a deployment database. Back up important data before production migrations.

## Available commands

Run these from `ANUX-App`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a production build. |
| `npm run start` | Start the production server after building. |
| `npm run db:generate` | Generate Prisma Client. |
| `npm run db:migrate` | Apply checked-in Prisma migrations. |

Before deploying, run:

```bash
npm run lint
npm run build
```

## Deployment

The live deployment is hosted on Render and built from the `ANUX-App` directory in this repository. It uses the app's Dockerfile and a Render PostgreSQL database.

To deploy your own instance:

1. Connect the GitHub repository to Render and create a **Web Service** using the **Docker** runtime.
2. Set the service root directory to `ANUX-App`.
3. Create a PostgreSQL database in the same region as the web service.
4. Configure `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and any provider credentials in Render's environment settings. Use the database's internal connection URL.
5. Deploy and review build and runtime logs. The container applies Prisma migrations before starting Next.js.
6. Add challenge records separately; migrations do not seed problems.

The free Render web service sleeps after inactivity. The free PostgreSQL plan is temporary and expires after 30 days, so choose a persistent paid database for a production deployment.

## API documentation

See the [API documentation](./ANUX-App/src/app/api/readme.md) for endpoint details.

## Contributing

Contributions are welcome. Open an issue to discuss a bug or feature, or submit a pull request with a clear description of the change and any relevant validation.
