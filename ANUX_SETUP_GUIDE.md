# ANUX setup guide

ANUX is a client-side React application built with Vite. It needs only Node.js 22 or later.

## Development

```bash
cd ANUX-App
npm ci
npm run dev
```

Vite prints the local address, normally `http://localhost:5173`.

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

The account name, learning goal, roadmap progress, activity heatmap, and completed practice questions are saved in the current browser's local storage. Clear browser site data to reset the local demo workspace.
