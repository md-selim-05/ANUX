# ANUX | AI Learning & Coding Practice Platform

## Overview
ANUX helps developers turn a learning goal into a guided roadmap, practice coding challenges, and track their progress. It combines an AI learning coach, the Monaco Editor, and a remote code execution service in one account.

## Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Setup](#project-setup)
- [API Documentation](#api-documentation)
- [Usage](#usage)
- [Contributing](#contributing)

## Features

- **AI Learning Coach:** Turn a goal and timeline into a personalized roadmap, connect its topics to coding problems, and track study milestones and practice activity from your ANUX account.
- **Multi-Language Execution:** Support for **C, C++, Python, JavaScript, and Java** using a secure remote execution engine.
- **Advanced Code Editor:** Integrated **Monaco-React Editor** providing a VS Code-like experience with syntax highlighting and indentation.
- **Real-Time Code Running:** Leverage **JudgeAPI** to run code against test cases and receive instant feedback on performance and errors.
- **Solution Sharing:** A dedicated space for users to write and share their logic using **React-MD Editor** for beautiful Markdown formatting.
- **AI Assistant:** A built-in chat assistant to help users brainstorm algorithms, explain time complexity, or debug code logic.
- **Progress Tracking:** Personalized dashboard displaying the total count of solved problems and a comprehensive history of all user submissions.
- **Secure Authentication:** Robust sign-up flow with **email verification** via **Resend Mail** and schema validation using **Zod**.

## Technologies Used

- **Next.js:** Full-stack React framework for optimized routing and server-side rendering.
- **Tailwind CSS:** For a sleek, responsive, and developer-centric UI/UX.
- **PostgreSQL:** Relational database for users, coding problems, submissions, solutions, and learning plans.
- **Prisma:** Type-safe database client and schema migrations.
- **JavaScript and React:** Application code and interactive user interfaces.
- **JudgeAPI:** External API for compiling and executing code in a sandboxed environment.
- **Monaco-React:** The industry-standard web code editor.
- **React-MD Editor:** A powerful Markdown editor for community solution posts.
- **Resend:** Professional email API for handling account verification.
- **React Hook Form & Zod:** For efficient form management and strict data validation.

## Project Setup

For the full Docker, PostgreSQL, dependency, environment, and login walkthrough, see [SETUP.md](./SETUP.md).

### Getting Started

Follow these steps to set up the project on your local machine:

1. **Configure the environment**
- Copy `.env.example` to `.env` and set `DATABASE_URL` for PostgreSQL, a strong NextAuth secret, Resend key, Groq key, and Judge0 endpoint/key. Prisma CLI reads `.env` automatically for database commands.
- Keep API keys server-side; never prefix them with `NEXT_PUBLIC_`.
- `GEMINI_API_KEY` is optional and enables the existing problem-page AI assistant.
2. **Start PostgreSQL** (or use the Docker setup below).
3. **Install Dependencies**
```bash
npm install
npm run db:generate
npm run db:migrate
```
4. **Run the Development Server**
```bash
npm run dev
```
The application will be accessible at http://localhost:3000.

### Docker setup

Docker Compose runs PostgreSQL with a persistent volume, waits for its health check, builds the app image, applies Prisma migrations, and starts the web app.
The first run initializes a new, empty PostgreSQL database; existing MongoDB records are not automatically imported.

```bash
cp .env.docker.example .env.docker
# Edit .env.docker and replace the development password and NextAuth secret.
docker compose up --build
```

Open http://localhost:3000. Stop the services with `docker compose down`; database data remains in the `postgres_data` volume. To remove the database and all its data, explicitly run `docker compose down -v`.

For local development without Docker, run `docker compose up -d postgres` after creating `.env.docker`, then use a local `DATABASE_URL` in `.env` with host `127.0.0.1` and port `5432`.

## API Documentation
See [API documentation](./src/app/api/readme.md).

## Usage

### For Users:

1. **Account Verification:** Sign up and verify your email through the link sent by **Resend**.
2. **Build a Learning Roadmap:** Sign in and describe your goal to the AI coach (for example, “I want to learn C++ within 2 months”). Your plan is saved to your ANUX account.
3. **Practice and Track:** Open linked problems from each roadmap topic, then view roadmap progress and submission activity on the learning dashboard.
4. **Solve Problems:** Choose a challenge, select your preferred language (C, C++, Python, JS, Java), and write code in the **Monaco Editor**.
5. **Run & Submit:** Use **Run** to test your logic against sample cases and **Submit** to save your practice activity.
6. **Chat with Bot:** Use the **ANUX assistant** to get hints, clarify problem statements, or brainstorm logic when stuck.

### AI learning coach configuration

The AI learning coach uses Groq chat completions. Configure `GROQ_API_KEY` in the ANUX app's server environment; `GROQ_MODEL` is optional and can pin a model. The API key is only used on the server. Learning plans and topic completion are stored as PostgreSQL JSON data on the authenticated user record. Practice activity is derived from that user's coding submissions.

### For Community & Sharing:

1. **Post Solutions:** Navigate to the solution tab and use the **Markdown Editor** (React-MD) to explain your approach with formatted code blocks and text.
2. **Track Growth:** View your profile to see the total count of problems solved and review your entire submission history.

## Contributing

Contributions are welcome! Whether you're fixing a bug, enhancing features, or suggesting improvements, feel free to submit a pull request or open an issue.
