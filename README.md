# Plateau Jobs

Monorepo: **Laravel API** (`backend/`) + **React + TypeScript + Tailwind** SPA (`frontend/`). AI-style job matching uses a deterministic scoring service (skills, experience, salary, location, preferences).

## Git

Branching, ignored files, and contribution notes: **[docs/GIT.md](docs/GIT.md)**. The repo includes a root `.gitignore`, `.gitattributes`, and per-app ignore rules under `backend/` and `frontend/`.

## Docker (local)

From the repo root:

```bash
docker compose up --build
```

The first start can take **a few minutes** while Composer installs PHP dependencies into the `backend_vendor` volume. The `frontend` service waits until the API passes its health check (`/up`).

Then open **http://localhost:5173** (main app). The API is at **http://localhost:8000/api/v1**.

**Admin dashboard (subdomain):** open **http://admin.localhost:5173** (modern browsers resolve `*.localhost` to your machine). Sign in as an admin on the main site first, or use the same credentials on the main login—admins are redirected to the admin host with a one-time token in the URL hash. Old links to `/admin` on the main site redirect to the admin subdomain.

On first run, load demo data:

```bash
docker compose exec backend php artisan db:seed --force
```

PostgreSQL is exposed on **localhost:5433** (user/password/database: `plateau`) so it does not clash with a local Postgres on 5432. Composer and npm dependencies live in named volumes so bind mounts stay fast. The backend container runs `composer install` on first start (empty `vendor` volume), so the first boot needs outbound internet to Packagist.

Stop: `docker compose down`. Remove DB volume: `docker compose down -v`.

### Docker troubleshooting

- **Frontend never starts** — it waits for the API healthcheck. Watch `docker compose logs -f backend` until you see `Server running on`. First boot is slow while Composer fills the `backend_vendor` volume.
- **Backend exits after “composer install”** — often a network blip; run `docker compose up backend` again. To reset dependencies: `docker compose down` then `docker volume rm plateau-jobs_backend_vendor` (adjust volume name from `docker volume ls` if different).
- **Database errors** — `docker compose down -v` resets Postgres data (you will need to migrate/seed again).
- **`entrypoint.sh` errors on Windows** — ensure the file uses LF line endings (see `docs/GIT.md` / `.gitattributes`).

## Quick start (without Docker)

### Backend

```bash
cd backend
cp .env.example .env
php artisan key:generate
touch database/database.sqlite   # or configure PostgreSQL in .env
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

API base URL: `http://127.0.0.1:8000/api/v1`

Queue jobs use the `queue_jobs` table (Laravel’s default `jobs` name is reserved for job postings).

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` to your API base (default `http://127.0.0.1:8000/api/v1`). For Docker or custom hosts, set `VITE_ADMIN_ORIGIN` and `VITE_MAIN_ORIGIN` (see `frontend/.env.example`).

**Admin UI:** with Vite running, use **http://admin.localhost:5173** (same port as the main app). Vite is configured with `host: true` and `allowedHosts` so both `localhost` and `admin.localhost` work.

## Demo accounts (password: `password`)

| Role      | Email                 |
| --------- | --------------------- |
| Admin     | admin@plateaujobs.test |
| Employer  | sarah@nextech.test    |
| Employer  | james@horizon.test    |
| Candidate | amina@candidate.test  |
| Candidate | david@candidate.test  |

## Features

- **Candidate:** profile & skills, resume upload, saved jobs, applications pipeline, AI recommendations, interview prep articles, offer response.
- **Employer:** company profile, publish jobs, applicant pipeline (shortlist, reject, schedule interview, send offer), matched candidates per job.
- **Admin:** analytics charts, user role management.

## Stack

- Laravel 13, Sanctum (Bearer tokens), Spatie Permission, SQLite or PostgreSQL.
- Vite, React 19, TanStack Query, React Router, Axios, Framer Motion, Recharts, Tailwind CSS v4.
