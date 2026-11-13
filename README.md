# ANUX

ANUX is a focused React learning workspace for coding goals.

The app takes users through a simple flow:

1. A public landing page introduces the product.
2. A user creates an account or logs in locally.
3. The AI-coach-style prompt captures a goal and timeline.
4. A goal-specific dashboard shows milestones, progress, and practice activity.
5. The practice workspace lets the user solve and complete coding questions.

The interface is intentionally focused: signed-in navigation contains only **Dashboard** and **Practice**.

## Technology

- React 19
- Vite
- Plain JavaScript and CSS
- Express API with PostgreSQL for accounts, plans, and completion state
- Resend email verification and HttpOnly cookie sessions

The UI is React/Vite; the small Node API is used only for secure accounts and persisted user data.

## Run locally

```bash
cd ANUX-App
npm ci
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

To exercise authentication locally, configure `DATABASE_URL`, `NEXTAUTH_SECRET` (or `AUTH_SECRET`), `RESEND_API_KEY`, and `RESEND_FROM_EMAIL`, then build and start the application server:

```bash
npm run build
npm start
```

## Checks

```bash
npm run lint
npm run build
```

## Docker

```bash
cd ANUX-App
docker compose up --build
```

Open `http://localhost:4173`.

## Render environment variables

Set these in the Render service before deploying:

- `DATABASE_URL` — Render PostgreSQL connection string
- `AUTH_SECRET` — a long random signing secret (the legacy `NEXTAUTH_SECRET` is also accepted)
- `RESEND_API_KEY` — Resend API key
- `RESEND_FROM_EMAIL` — a sender on a verified Resend domain

The Docker image runs `npm start`, which is the protected application server—not `vite preview`.
