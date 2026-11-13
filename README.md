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
- Browser `localStorage` for demo account, plan, progress, and completion state

No framework server, database, or external runtime credentials are required to run this version.

## Run locally

```bash
cd ANUX-App
npm ci
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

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
