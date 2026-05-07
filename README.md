# FletNix

FletNix is a Netflix titles browser that imports `netflix_titles.csv` into MongoDB and provides a UI to search, filter, paginate, and view title details.

## Features (rubric mapping)

- Authentication: register/login with `email`, `password`, `age` (passwords are hashed).
- Paginated catalog: 15 items per page.
- Search: by title and cast.
- Age restriction: users under 18 cannot see titles rated `R` (enforced by the API).
- Filter: Movie vs TV Show.
- Detail page: shows all fields from the database.
- UI/UX: Tailwind-based responsive layout.
- Testing: Playwright E2E for API and UI.

## Prerequisites

- Node.js 18+
- MongoDB (local) or Docker

## Local setup

### 1) Start MongoDB

With Docker:

```bash
docker compose up -d
```

### 2) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run import-csv   # requires CSV file; see below
npm run dev
```

- API runs at `http://localhost:3000`

### 3) Frontend

```bash
cd frontend
npm install
npm start
```

- UI runs at `http://localhost:4200`

### CSV import

Place the CSV at `data/netflix_titles.csv` (create the `data/` folder at repo root) or set `CSV_PATH` in `backend/.env`.

## Running E2E tests (Playwright)

The E2E tests run against an **in-memory MongoDB** harness with seeded data (so you do not need the CSV for tests).

```bash
npm install
npx playwright install
npm run e2e
```

## Environment variables

Backend uses:

- `MONGODB_URI`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `CSV_PATH`
