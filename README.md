# UNRACK

An offline-first workout tracking PWA for planning sessions, logging sets, and reviewing training progress.

## Features

- Browse exercise libraries for gym and home training.
- Explore workout programs and customize routines.
- Log workouts and review session summaries.
- Track progress and collect achievement tickets.
- Create shareable progress posters.
- Store profiles and training data locally with IndexedDB.

## Getting started

Install Node.js 24 or a compatible current release, then run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Your training data is stored in the browser on the current device.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `node --test tests/*.test.mjs` | Run the frontend tests |

## Optional exercise API

The `api/` directory contains a PostgreSQL-backed exercise catalog service. The frontend works independently of it. See [API setup and routes](api/README.md) for installation, environment variables, and tests.

## Project structure

```text
src/        React application, local persistence, and UI
public/     Static assets and exercise media
api/        Optional Express and PostgreSQL service
tests/      Frontend tests
scripts/    Project utilities
```

## Technology

React, TypeScript, Vite, Dexie, Motion, and Tailwind CSS.

## Asset attribution

Exercise illustrations and GIFs in `public/exercises/` carry Gym Visual attribution. Third-party assets remain subject to their respective rights and terms. Verify redistribution rights before publishing or reusing them.
