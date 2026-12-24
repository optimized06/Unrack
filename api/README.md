# UNRACK exercise API

This optional PostgreSQL service contains the 42 built-in UNRACK exercises. Custom exercises stored in a browser are not included. The existing offline app remains independent of this service.

## Setup

Install Node.js 22.18+ and PostgreSQL. From the project root run

```powershell
Set-Location api
npm install
$env:DATABASE_URL = 'postgresql://user:password@localhost:5432/unrack'
npm run seed
node index.js
```

The API listens on port 3001. Set `PORT` to change it. `ALLOWED_ORIGINS` accepts comma-separated origins and defaults to all origins. Use a restricted list for deployment. Seeding creates the table and preserves existing IDs. The checked-in `catalog.json` makes seeding independent of the downloaded dataset.

## Routes

- `GET /exercises` supports `page`, `limit` (1–100), `category`, `body_part`, `equipment`, `muscle_group` and `target`. Filters use case-insensitive literal substring matching.
- `GET /exercises/random` returns a random exercise.
- `GET /exercises/:id` returns one exercise or a JSON 404.
- `GET /categories`, `/body-parts`, and `/equipment` return sorted distinct values.

IDs are UNRACK string IDs. Media paths reference the existing UNRACK public assets, served by the frontend. This API does not serve media. Some translations are null where no exact dataset name matched. Media remains subject to the terms in `THIRD_PARTY_NOTICES.md`.

To regenerate the catalog after changing the seed, run `node export-catalog.js` from `api`. Optionally set `EXERCISE_DATASET` to the downloaded dataset JSON path to include exact-name translations.

Run `npm test` for route tests using a mock database. A live PostgreSQL connection is required to seed and run the service.
