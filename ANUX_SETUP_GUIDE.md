# ANUX --- Complete Setup, Development, and Maintenance Guide

This guide is the operational setup guide for the current ANUX project.
It is based on the project's existing `SETUP.md`, its
Next.js/Prisma/PostgreSQL/Docker configuration, and the setup issues
encountered while bringing the project up on Ubuntu.

It covers a recommended Docker Compose setup, an optional host-based
development setup, database initialization, API credentials,
verification, troubleshooting, and safe maintenance.

> **Important:** Run project commands from the directory that contains
> `package.json`, `compose.yaml`, and `prisma/`. In the current machine
> setup, that directory was `~/Projects/ANUX/ANUX-App`. If the project
> is moved, use its new location instead.

------------------------------------------------------------------------

## 1. Project stack and prerequisites

ANUX uses:

-   **Next.js** for the web application.
-   **Prisma** for database access and migrations.
-   **PostgreSQL** for persistent application data.
-   **Docker Engine and Docker Compose** for the recommended
    containerized setup.
-   **Node.js 22 or later and npm** for local development and package
    management.

Optional integrations:

-   **Resend** --- signup verification and password-reset emails.
-   **Groq** --- AI-generated learning plans.
-   **Judge0** --- code execution.
-   **Gemini** --- optional AI code assistant on problem pages.

### 1.1 Check the tools on Ubuntu

Open a terminal and run:

``` bash
node -v
npm -v
git --version
docker --version
docker compose version
```

The Node.js version must be 22 or later.

Check Docker:

``` bash
sudo systemctl status docker
```

If Docker is not running:

``` bash
sudo systemctl start docker
```

The current Ubuntu account may not have permission to access Docker
without `sudo`. Until Docker permissions are deliberately configured,
use `sudo docker ...` consistently. Do not mix privileged and
unprivileged Compose commands because they can cause confusing
permission or context differences.

### 1.2 Move to the project root

``` bash
cd ~/Projects/ANUX/ANUX-App
pwd
ls -la
```

Confirm that these project files/folders exist:

``` text
package.json
package-lock.json
compose.yaml
Dockerfile
.env.example
.env.docker.example
prisma/
src/
```

The setup guide (`SETUP.md`) should also be present.

------------------------------------------------------------------------

## 2. Understand the two supported run modes

Choose one mode for a development session.

### Option A --- Docker Compose (recommended for a first setup)

Docker runs both services:

-   `postgres` --- PostgreSQL database.
-   `app` --- Next.js application.

The app container connects to PostgreSQL using the Compose service
hostname `postgres` and the container port `5432`.

**Use this mode if you want the whole project running in Docker.** It is
the recommended path in this guide.

### Option B --- Local Next.js process with Docker PostgreSQL

In this mode:

-   PostgreSQL runs in Docker.
-   Next.js runs directly on Ubuntu using `npm run dev`.
-   The host-run app connects to PostgreSQL through `127.0.0.1` and the
    published host port.

Do not run the Docker `app` service and the host `npm run dev` server at
the same time unless you intentionally want two application instances
and have resolved port conflicts.

------------------------------------------------------------------------

## 3. Configure environment variables and API credentials

ANUX uses environment files for server-side configuration.

  -----------------------------------------------------------------------
  File                                Purpose
  ----------------------------------- -----------------------------------
  `.env.example`                      Template for running Next.js
                                      directly on the host

  `.env.docker.example`               Template for Docker Compose

  `.env`                              Host/local app environment (created
                                      from `.env.example`)

  `.env.docker`                       Docker Compose environment (created
                                      from `.env.docker.example`)
  -----------------------------------------------------------------------

Create the Docker environment file only if it does not already exist:

``` bash
cp .env.docker.example .env.docker
```

If `.env.docker` already exists, **do not overwrite it**. Edit the
existing file instead:

``` bash
nano .env.docker
```

### 3.1 Environment variable reference

  ---------------------------------------------------------------------------------
  Variable                        Required for            Purpose
  ------------------------------- ----------------------- -------------------------
  `DATABASE_URL`                  Database-backed app     Prisma PostgreSQL
                                  features                connection string

  `NEXTAUTH_URL`                  Authentication          Local URL:
                                                          `http://localhost:3000`

  `NEXTAUTH_SECRET`               Authentication          Unique secret used to
                                                          sign/verify auth tokens

  `RESEND_API_KEY`                Signup/password-reset   Resend API credential
                                  email                   

  `GROQ_API_KEY`                  AI learning plans       Groq API credential

  `GROQ_MODEL`                    Optional                Pins a Groq chat model;
                                                          leave blank for model
                                                          discovery

  `JUDGE0_BATCH_API_BATCH_LINK`   Code execution          Judge0 batch-submissions
                                                          endpoint

  `JUDGE0_BATCH_API_KEY`          Code execution          Judge0 API credential

  `GEMINI_API_KEY`                Optional AI code        Gemini API credential
                                  assistant               

  `POSTGRES_USER`                 Docker PostgreSQL       Database username

  `POSTGRES_PASSWORD`             Docker PostgreSQL       Database password

  `POSTGRES_DB`                   Docker PostgreSQL       Database name
  ---------------------------------------------------------------------------------

The project guide identifies `anux` as the default database username and
database name in its backup/restore examples. Confirm the actual values
in `.env.docker.example` and use matching values in `.env.docker` and
`DATABASE_URL`.

### 3.2 Generate a secure authentication secret

Run:

``` bash
openssl rand -base64 32
```

Copy the generated value into `NEXTAUTH_SECRET` in the environment file
used by your chosen run mode.

Keep the same secret across restarts and all instances in one
environment. Changing it can invalidate existing sessions.

### 3.3 Docker database URL

For the Docker Compose app container, the database URL must use the
Compose service hostname:

``` env
DATABASE_URL="postgresql://USER:PASSWORD@postgres:5432/DATABASE?schema=public"
```

Replace `USER`, `PASSWORD`, and `DATABASE` with the values configured in
the same `.env.docker` file.

The hostname `postgres` is correct **inside the Compose network**. Do
not replace it with `localhost` or `127.0.0.1` for the Docker app.

### 3.4 Keep secrets private

-   Never commit `.env` or `.env.docker`.
-   Never put server API keys in variables prefixed with `NEXT_PUBLIC_`.
-   Never paste API keys into source code, screenshots, chat messages,
    issue reports, or logs.
-   Use unique, strong database and authentication secrets.
-   If a key has been exposed, revoke/rotate it in the provider
    dashboard and update the local environment file.
-   Restart/recreate the relevant app container after changing
    environment variables.

------------------------------------------------------------------------

## 4. Recommended setup --- Docker Compose

### 4.1 Check the Compose services

From the project root:

``` bash
sudo docker compose config --services
```

The current project is expected to define:

``` text
postgres
app
```

If the command reports a configuration error, fix that before starting
containers.

### 4.2 Check for port conflicts before starting PostgreSQL

The default PostgreSQL host port is `5432`. Only one service can bind
that host port at a time.

Check what is listening:

``` bash
sudo ss -ltnp | grep ':5432'
```

Check existing containers and published ports:

``` bash
sudo docker ps -a
```

If another project is using port `5432`, choose one of these approaches:

1.  Stop the other project only if you are sure it is no longer needed;
    or
2.  Change ANUX's PostgreSQL **host-side** port mapping in
    `compose.yaml` to an unused port, for example `5433:5432`.

If the mapping is changed to `5433:5432`, the Docker app must still use
`postgres:5432` in `DATABASE_URL`. Only a host-run app would use
`127.0.0.1:5433`.

Do not remove containers or volumes belonging to another project unless
you explicitly intend to do so. Removing a container and deleting its
volume are different operations.

### 4.3 Start PostgreSQL first

``` bash
sudo docker compose up -d postgres
```

Check status:

``` bash
sudo docker compose ps
```

Wait until PostgreSQL reports `healthy`. If it is still `starting`, wait
briefly and check again.

Check readiness:

``` bash
sudo docker compose exec postgres pg_isready
```

If your configured database/user are known, you can make the check
explicit:

``` bash
sudo docker compose exec postgres pg_isready -U anux -d anux
```

Use the actual configured username and database if they differ from
`anux`.

### 4.4 Start/build the application

Once PostgreSQL is healthy:

``` bash
sudo docker compose up --build -d
```

The project's Compose app startup command is configured to apply Prisma
migrations before starting the Next.js server. The setup guide describes
the Docker startup flow as waiting for the database health check,
applying migrations, and then starting the web app.

Check both services:

``` bash
sudo docker compose ps
```

Inspect application logs:

``` bash
sudo docker compose logs --tail=100 app
```

Follow logs live when diagnosing startup:

``` bash
sudo docker compose logs -f app postgres
```

Press `Ctrl+C` to stop following logs; this does not stop the
containers.

### 4.5 Open ANUX

Open the app in your browser:

``` text
http://localhost:3000
```

If the app does not load, check the app logs and the published port:

``` bash
sudo docker compose ps
```

------------------------------------------------------------------------

## 5. Verify the database connection and Prisma migrations

A healthy PostgreSQL container proves that the database server is
running. It does not, by itself, prove that the app's credentials are
correct or that Prisma migrations have succeeded.

### 5.1 Check PostgreSQL readiness

``` bash
sudo docker compose exec postgres pg_isready
```

### 5.2 Check the application logs for migration results

``` bash
sudo docker compose logs --tail=150 app
```

Look for Prisma migration errors, authentication failures, or a
successful Next.js startup.

### 5.3 List database tables

After migrations have completed, list tables:

``` bash
sudo docker compose exec postgres psql -U anux -d anux -c '\dt'
```

Replace `anux` with the configured `POSTGRES_USER` and `POSTGRES_DB` if
they differ.

The Prisma schema includes users, problems, submissions, and shared
solutions. The migrations create the database schema, but do **not**
automatically populate coding-problem records.

### 5.4 If migrations have not run

The project package scripts include:

``` bash
npm run db:generate
npm run db:migrate
```

For the Docker Compose setup, the app startup command is intended to run
migrations. Check `compose.yaml` and the app logs before running
migration commands manually. Avoid applying migrations against a
different database by mistake.

------------------------------------------------------------------------

## 6. Alternative --- Local Next.js development with Docker PostgreSQL

Use this mode if you prefer running the Next.js development server
directly on Ubuntu while keeping PostgreSQL in Docker.

### 6.1 Create the host environment file

``` bash
cp .env.example .env
```

If `.env` already exists, do not overwrite it.

### 6.2 Configure the Docker database environment

Create `.env.docker` only if it does not exist:

``` bash
cp .env.docker.example .env.docker
```

Set a strong `POSTGRES_PASSWORD` in `.env.docker`. Confirm the username
and database values.

### 6.3 Configure the host app database URL

In `.env`, use the host address and published host port:

``` env
DATABASE_URL="postgresql://USER:PASSWORD@127.0.0.1:5432/DATABASE?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="YOUR_GENERATED_SECRET"
```

If you changed the Compose host port to `5433:5432`, use
`127.0.0.1:5433` here.

The credentials and database name must match `.env.docker`. URL-encode
reserved characters in the username or password when placing them in a
connection URL.

### 6.4 Start only PostgreSQL

``` bash
sudo docker compose up -d postgres
sudo docker compose ps
```

Wait for the database to report healthy.

### 6.5 Install packages and prepare Prisma

From the project root:

``` bash
npm ci
npm run db:generate
npm run db:migrate
```

`npm ci` installs the exact dependency versions from
`package-lock.json`.

### 6.6 Start the development server

``` bash
npm run dev
```

Open:

``` text
http://localhost:3000
```

Stop the Next.js server with `Ctrl+C`.

When finished with the database, stop only the PostgreSQL service if
desired:

``` bash
sudo docker compose stop postgres
```

------------------------------------------------------------------------

## 7. Prisma database workflow

The database schema is defined in:

``` text
prisma/schema.prisma
```

Checked-in migrations are in:

``` text
prisma/migrations/
```

Useful scripts:

``` bash
# Generate Prisma Client
npm run db:generate

# Apply checked-in migrations
npm run db:migrate
```

When intentionally changing the Prisma schema during development:

``` bash
npx prisma migrate dev --name describe_the_change
npm run db:generate
```

Review and commit the schema and generated migration together.

For staging/production, apply committed migrations with:

``` bash
npm run db:migrate
```

Do not use `prisma migrate dev` against a production database. Back up
important data before production migrations.

------------------------------------------------------------------------

## 8. API integrations

Configure only the integrations required for the features you intend to
test.

  -------------------------------------------------------------------------------
  Integration             Feature                 Required configuration
  ----------------------- ----------------------- -------------------------------
  Resend                  Signup verification and `RESEND_API_KEY`
                          password-reset emails   

  Groq                    AI learning-plan        `GROQ_API_KEY`; optional
                          generation              `GROQ_MODEL`

  Judge0                  Code execution          `JUDGE0_BATCH_API_BATCH_LINK`
                                                  and `JUDGE0_BATCH_API_KEY`

  Gemini                  Problem-page AI         `GEMINI_API_KEY`
                          assistant               
  -------------------------------------------------------------------------------

The app can start without optional provider keys, but the corresponding
provider-backed features will not work until configured.

For production email delivery, the project guide notes that the current
email helpers use Resend's onboarding sender. Configure an authorized,
verified sender/domain before relying on production email delivery.

After changing environment variables, restart/recreate the app container
so it reads the updated values:

``` bash
sudo docker compose up -d --force-recreate app
```

------------------------------------------------------------------------

## 9. Run quality checks and production build

The package scripts include:

``` bash
npm run lint
npm run build
```

Run these from the project root in a correctly configured environment.

For a local production-mode smoke test, ensure `.env` is configured,
PostgreSQL is available, and migrations have been applied. Then run:

``` bash
npm run start
```

The app listens on port `3000` by default.

------------------------------------------------------------------------

## 10. Everyday Docker commands

Run these from the project root.

``` bash
# Show service status
sudo docker compose ps

# Start services in the background
sudo docker compose up -d

# Rebuild and start after code/image changes
sudo docker compose up --build -d

# View app and database logs
sudo docker compose logs -f app postgres

# View only app logs
sudo docker compose logs -f app

# Stop services without deleting database data
sudo docker compose down

# Stop only the app service
sudo docker compose stop app

# Start only the app service
sudo docker compose start app
```

**Data safety:** `docker compose down` preserves named volumes. Do not
run `docker compose down -v` unless you intentionally want to delete the
Compose database volume and all data stored in it.

Do not run `docker volume prune` as routine cleanup. It can remove
volumes that are not currently attached to containers.

------------------------------------------------------------------------

## 11. Database backup and restore

### 11.1 Create a backup

For the default Compose database values:

``` bash
sudo docker compose exec -T postgres pg_dump -U anux anux > anux-backup.sql
```

If your database username or name differs, replace the values
accordingly.

Store backups somewhere safe, preferably outside the database host.
Encrypt backups and restrict access because they contain user data.

### 11.2 Restore a backup

Confirm the target database carefully before restoring:

``` bash
sudo docker compose exec -T postgres psql -U anux -d anux < anux-backup.sql
```

Do not restore over a live database without a deliberate recovery plan.
Verify backups by periodically testing restoration.

------------------------------------------------------------------------

## 12. Troubleshooting

### 12.1 Docker permission denied

Example:

``` text
permission denied while trying to connect to the Docker API
```

Use `sudo` for Docker commands:

``` bash
sudo docker compose ps
```

If you later configure non-root Docker access, follow Ubuntu/Docker's
security guidance. Membership in the `docker` group grants highly
privileged access to the host.

### 12.2 PostgreSQL port 5432 is already allocated

Identify the listener:

``` bash
sudo ss -ltnp | grep ':5432'
```

Inspect containers and port mappings:

``` bash
sudo docker ps -a
```

If another project uses the port, either stop that project's containers
deliberately or change ANUX's host-side mapping to an unused port, for
example:

``` yaml
ports:
  - "5433:5432"
```

Keep the Docker app's database hostname and port as `postgres:5432`. For
host-run Next.js, use `127.0.0.1:5433` when the host mapping is
`5433:5432`.

### 12.3 Database connection refused

Check:

``` bash
sudo docker compose ps
sudo docker compose logs --tail=100 postgres
```

Confirm PostgreSQL is healthy. In Docker mode, make sure `DATABASE_URL`
uses `postgres` as the hostname, not `localhost`.

### 12.4 Database authentication failed

Check that:

-   `POSTGRES_USER` matches the username in `DATABASE_URL`.
-   `POSTGRES_PASSWORD` matches the password used when the database was
    initialized.
-   `POSTGRES_DB` matches the database name in `DATABASE_URL`.

**Important:** The official PostgreSQL container initialization
variables do not automatically change the password or recreate the
database after a persistent data volume has already been initialized.
Editing `.env.docker` alone may not change credentials inside an
existing database volume.

Do not delete the volume to fix a password mismatch unless you
intentionally want to erase the database. First inspect the existing
database and choose a safe password-change or recovery procedure.

### 12.5 Prisma reports missing tables

Confirm `DATABASE_URL` points to the intended database, then inspect app
logs:

``` bash
sudo docker compose logs --tail=150 app
```

Apply checked-in migrations using the project's migration workflow. Do
not point the app at an unintended database.

### 12.6 Signup or password-reset email fails

Check `RESEND_API_KEY`, Resend account status, sender/domain
authorization, and provider logs. Restart the app after changing the
key.

### 12.7 Learning plan cannot be generated

Check `GROQ_API_KEY`. If `GROQ_MODEL` is explicitly set, confirm that
model is available to the key; otherwise leave it blank for model
discovery.

### 12.8 Code execution is unavailable

Check that both Judge0 variables refer to the same provider account and
that the endpoint is the batch-submissions endpoint.

### 12.9 AI code assistant is unavailable

Set `GEMINI_API_KEY` in the app's server-side environment. Gemini is
optional and is separate from Groq learning-plan generation.

### 12.10 Docker app exits during startup

Inspect both services:

``` bash
sudo docker compose logs app postgres
```

Check the PostgreSQL health check, required environment variables,
database URL, and Prisma migration output.

### 12.11 Environment changes do not take effect

Restart or recreate the app service:

``` bash
sudo docker compose up -d --force-recreate app
```

------------------------------------------------------------------------

## 13. Production deployment checklist

Before making ANUX publicly available:

1.  Configure production secrets in the hosting provider's
    environment/secret settings. Do not upload development `.env` files.
2.  Use a production PostgreSQL connection URL and the provider's
    required SSL options.
3.  Set `NEXTAUTH_URL` to the public HTTPS origin.
4.  Generate a unique, strong `NEXTAUTH_SECRET`.
5.  Configure only the required Resend, Groq, Judge0, and Gemini
    credentials.
6.  Configure a verified Resend sender/domain for production email.
7.  Build and deploy the application.
8.  Apply committed Prisma migrations before serving traffic.
9.  Verify signup, sign-in, email delivery, database reads/writes, and
    each configured provider feature.
10. Back up the database and verify the restore process.

Keep development, staging, and production databases and credentials
separate. Rotate credentials if access changes or a key is exposed.

------------------------------------------------------------------------

## 14. First-start checklist

Use this checklist when setting up ANUX on a new machine:

-   [ ] Node.js 22+ and npm are installed.
-   [ ] Git is available.
-   [ ] Docker Engine is running.
-   [ ] Docker Compose plugin is available.
-   [ ] Terminal is in the project root (the directory containing
    `package.json`).
-   [ ] `.env.docker` exists and is not overwritten accidentally.
-   [ ] `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` are
    configured.
-   [ ] `DATABASE_URL` uses `postgres` as the Docker hostname.
-   [ ] `NEXTAUTH_URL` is `http://localhost:3000` for local use.
-   [ ] A unique `NEXTAUTH_SECRET` has been generated.
-   [ ] Required provider keys are configured privately.
-   [ ] Host port `5432` is available, or a different host-side port is
    configured.
-   [ ] PostgreSQL container reports `healthy`.
-   [ ] App container starts without migration errors.
-   [ ] `http://localhost:3000` opens.
-   [ ] Prisma-created tables are visible in PostgreSQL.
-   [ ] A database backup plan exists before important data is added.

------------------------------------------------------------------------

## 15. Project reference files

Use these files when working on the project:

  File                      Purpose
  ------------------------- -----------------------------------------------
  `README.md`               Project overview and features
  `SETUP.md`                This setup, deployment, and maintenance guide
  `src/app/api/readme.md`   API endpoint notes
  `prisma/schema.prisma`    Database models and relations
  `prisma/migrations/`      Checked-in database migrations
  `compose.yaml`            Docker Compose services
  `Dockerfile`              App container build
  `.env.example`            Host development environment template
  `.env.docker.example`     Docker Compose environment template
  `package.json`            Dependencies and npm scripts

------------------------------------------------------------------------

## Final safety reminders

-   Never share `.env`, `.env.docker`, API keys, database passwords, or
    authentication secrets.
-   Do not delete Docker volumes as a routine troubleshooting step.
-   Do not run destructive cleanup commands unless you understand
    exactly which project's data they affect.
-   Keep the Docker database hostname as `postgres` for the app
    container.
-   Back up important data before schema changes, migrations, or
    restores.
