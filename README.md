# Car price admin app

## Prerequisites

- **To run only:** Docker
- **To develop:** Python 3, pip, Node + npm (LTS), Docker

## Run app

From the root folder:

```bash
docker compose up --build
```

- First start may take a while, as Docker has to pull and build all dependencies.
- The frontend app is available at <http://localhost:3000>.
- The backend app is available at <http://localhost:5000> (`/api`-prefixed routes).

## Develop app

### Backend

```bash
cd backend

# create virtual env
python -m venv .venv

# on linux, make the activate script executable (if needed)
chmod +x .venv/bin/activate

# activate virtual env
.venv/bin/activate

# install dependencies
.venv/bin/pip install -r pip-freeze.txt

# run app (without docker services)
.venv/bin/python run.py

# run import worker in a separate session (without docker services)
.venv/bin/python worker.py
```

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

## Notable technologies

### Backend

- **Web framework:** Flask
- **ORM + persistence:** Marshmallow + SQLAlchemy
- **Database:** Postgres (dockerized)
- **Distributed cache + async processing for CSV import:** Redis + Redis Queue (RQ) (dockerized)
- **API docs:** Flasgger (OpenAPI 3)

### Frontend

- **Web framework:** React + Next.js
- **UI:** Material UI (MUI)
- **API gen:** openapi-typescript + openapi-fetch (`npm run generate:api`)
- **Responsive design + general styling:** Tailwind

## Choices

The environment is fully dockerized. Services are:

- Postgres DB
- Redis
- Frontend Next.js start (in dev mode)
- Backend Flask start
- Backend RQ (import job) worker

## Architecture

### Backend

CSV data is normalized into separate tables with foreign keys:

- `cars` — FK on `models`, `sources`, `fuel_types`
- `models` — FK on `brands`
- `brands`
- `fuel_types` — preseeded on app start, enumerated to five types as per the given test CSV
- `sources`
- `car_import_errors` — populated when the import job finds validation errors

#### CSV import

- Processed asynchronously via RQ.
  - Persists when the browser running the frontend is closed.
- `car_import_errors` is cleared on each import start (also see *Limitations*).
- The file is streamed from disk, broken into 1000-line batches.
- Validation and duplication errors are handled and persisted into `car_import_errors`.
- Data is flushed into tables in one commit per batch (`ceil(n / 1000)` commits).
- A polling endpoint for the job returns the current job status.
- Duplication is checked with a DB-layer composite key on `cars`: `(model_id, price, registration_date, mileage_km, source_id)`.
  - On dupes, Postgres `ON CONFLICT DO UPDATE ... RETURNING id` is used (idempotent, no actual effect, but a DBMS-specific feature).
- Validation errors are handled in `app/csv_utils.py`.
  - Four formats are allowed for date parsing:
    - `YYYY-MM-DD`
    - `YYYY/MM/DD`
    - `MM/DD/YYYY`
    - `DD-MM-YYYY`
  - Deliberately left out, due to ambiguity with `MM/DD/YYYY`: `DD/MM/YYYY`.

#### Main routes

- `/api/cars` — main imported-data listing route.
- `/api/statistics/top` — returns the top 5 most expensive car models.
- `/api/upload` — CSV import.

### Frontend

- Responsive design (mobile and tablet+desktop sizes).
  - Navigation module differs on mobile (bottom nav bar) vs. tablet+desktop (side panel).
- Dark/light theme switch and automatic system theme recognition.
  - `RootLayout` `ThemeProvider`.
- `RootLayout` `SnackbarProvider` for generic message displaying.
- `RootLayout` `ImportPollingProvider` for starting and stopping backend job polling every 5s.
- Filters above the `/cars` list:
  - Brand, model, source as text filters.
  - Fuel types in a select (values fetched from the server).
  - Numeric and date min/max filters.
  - "Latest price per model" filter.
- Pagination on the `/cars` and `/import` lists.
- One statistical bar chart under `/statistics`.
- CSV import:
  - Importing is temporarily blocked until processing jobs are done.
  - Refreshes routes on import finish (lists and statistics refresh when actively displayed).

## Limitations

- Multiple import process jobs can start — each could delete the others' import errors either partially or fully.
- No automated tests available due to time limit.
  - Choice would be pytest + Playwright.
- API gen is manual, and needs the backend server to be up to request.
- Data tests done with up to 1M-row CSV.
  - Found under `backend/test_data`.
- No custom 404 and other status code pages due to time limit.
- No sorting on frontend tables.
- No loading indicators or UI skeletons when the import polling provider reloads UI.
- Probably some other things.

## Feature suggestions

- Authentication, registration, email sending (registration, forgotten password, import failed/done, etc.).
- Jobs per user.
- Sorting on tables.
- Additional charts.
- AI prompt filter field for the cars list (3rd-party LLM integration, builds the GET request query params, etc.).
