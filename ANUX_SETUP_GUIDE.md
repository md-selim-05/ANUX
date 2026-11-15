# ANUX setup guide

ANUX is a React/Vite application with a small Express authentication API. It needs Node.js 22 or later, PostgreSQL, and Resend credentials for the full signup flow.

## Development

```bash
cd ANUX-App
npm ci
npm run dev
```

Vite prints the local address, normally `http://localhost:5173`.

For verified signup, set `DATABASE_URL`, `AUTH_SECRET` (or `NEXTAUTH_SECRET`), `RESEND_API_KEY`, and `RESEND_FROM_EMAIL`, then run the built server:

```bash
npm run build
npm start
```

## Quality checks

```bash
npm run lint
npm run build
```

The production bundle is created in `ANUX-App/dist`.

## Container preview

```bash
cd ANUX-App
docker compose up --build
```

Open `http://localhost:4173`.

## Data behavior

Passwords are hashed before storage. Email verification codes are hashed, expire after 10 minutes, and are delivered through Resend. Authenticated sessions use HttpOnly cookies. Each verified account has its own server-side learning plan, activity heatmap, and completed questions.

## Demo account

To create the verified demo account (`demo_user` / `demo@gmail.com` / `demopass`) from the Compose application container, run:

```bash
docker compose exec app npm run db:seed-demo:runtime
```

For a Render Shell, run the same `npm run db:seed-demo:runtime` command. The operation is idempotent: it updates the existing demo account rather than adding duplicates.

### Seeding through a Render deploy

If a Render Shell is unavailable, add `SEED_DEMO_USER=true` to the service environment variables and deploy. The server creates or updates the verified demo user during startup. Once the deployment log says `Verified demo user is ready.`, remove the flag and redeploy so the seed does not run on later restarts.
