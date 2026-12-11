# GrabASeat — Event Ticket Booking System

A full-stack Event Ticket Booking System built for the **Incubyte TDD Kata** assessment using **FastAPI**, **PostgreSQL**, **SQLAlchemy 2.x**, **Alembic**, **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

---

## Features

- **Authentication & RBAC:** Customer registration, JWT login, Argon2 password hashing (`pwdlib`), `/api/auth/me` profile endpoint, and backend-enforced `customer` vs `admin` authorization.
- **Event Discovery & Search:** Upcoming non-deleted events with real-time seat availability, case-insensitive search by name/venue, category navigation, date range and price range filters, and sorting.
- **Transactional Ticket Booking:** Atomic PostgreSQL `SELECT ... FOR UPDATE` row locking prevents overselling under concurrent requests, preserves historical unit and total prices (`Decimal`), and rejects invalid quantities or past/sold-out events.
- **My Bookings & Atomic Cancellation:** View confirmed, past, and cancelled bookings; cancel upcoming confirmed bookings with confirmation dialog and atomic seat restoration (double-cancellation and past-event cancellation rejected).
- **Protected Admin Console:** Overview metrics, event creation/editing, non-destructive soft deletion (blocked if confirmed bookings exist), and atomic seat additions (`POST /api/events/:id/add-seats`).
- **Idempotent Demo Seeding:** Local development seeds a demo admin, demo customer, 15 upcoming events (including sold-out events), 2 past events, and sample bookings without duplicating data on container restarts.

---

## Technology Stack

- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL 17, Pydantic v2, PyJWT, Argon2 (`pwdlib` / `argon2-cffi`), Pytest, HTTPX.
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Axios, TanStack Query, Lucide React, Vitest, React Testing Library, Playwright.
- **Infrastructure:** Docker, Docker Compose (`db`, `backend`, `frontend` + isolated `compose.test.yaml`), GitHub Actions CI.

---

## Architecture

Modular monolith with clean separation of concerns:

```text
backend/app/
├── api/           # FastAPI routers (HTTP request/response & status codes)
├── core/          # Config, Argon2/JWT security, domain exceptions, demo seeding
├── dependencies/  # DB session & auth/admin dependencies
├── models/        # SQLAlchemy 2.x ORM models & DB check constraints
├── repositories/  # Database queries & row-level locking
├── schemas/       # Pydantic request/response validation
├── services/      # Business rules & transaction boundaries
└── main.py        # App entrypoint, lifespan seeding, exception handlers
```

Frontend (`frontend/src/`) separates `services/` (Axios `/api` client), `context/` (`AuthContext`), `components/` (reusable UI & domain components), `pages/`, and `types/`.

---

## Database Design

- **`users`**: `id` (UUID PK), `name`, `email` (unique, normalized lowercase), `password_hash`, `role` (`customer` | `admin`), `created_at`, `updated_at`.
- **`events`**: `id` (UUID PK), `event_code` (unique, normalized uppercase), `name`, `venue`, `category`, `description`, `image_url`, `starts_at` (timestamptz), `ticket_price` (`Numeric(10, 2) >= 0`), `seats_available` (`Integer >= 0`), `deleted_at` (soft delete), `created_at`, `updated_at`.
- **`bookings`**: `id` (UUID PK), `user_id` (FK -> `users.id`), `event_id` (FK -> `events.id`), `tickets` (`Integer > 0`), `unit_price_at_booking` (`Numeric(10, 2)`), `total_price` (`Numeric(10, 2)`), `status` (`confirmed` | `cancelled`), `booked_at` (timestamptz), `cancelled_at` (timestamptz).

---

## Prerequisites

- **Docker & Docker Compose** (no local Python, Node.js, or PostgreSQL installation required to run the stack or backend tests).
- Optional for local frontend/E2E runs outside Docker: Node.js 22+.

---

## How to Run (Quick Start)

### Option 1: Docker Compose (Recommended — No local Python/Node/Postgres required)

1. **Make sure Docker Desktop is running**, then from the repository root run:
   ```bash
   docker compose up --build -d
   ```
   This automatically starts PostgreSQL, runs Alembic migrations, seeds demo data, and launches the backend and frontend.
2. **Open the application:**
   - **Frontend (GrabASeat):** `http://localhost:3000`
   - **Backend API Docs (Swagger):** `http://localhost:8000/docs`
3. **View logs:**
   ```bash
   docker compose logs -f
   ```
4. **Stop the application:**
   ```bash
   docker compose down
   ```
5. **Reset local database (WARNING: permanently deletes all local database data):**
   ```bash
   docker compose down -v
   ```

### Option 2: Local Development (Without Docker for Frontend/Backend)

- **Backend:**
  ```bash
  cd backend
  python -m venv .venv
  # Activate venv, then:
  pip install -r requirements.txt
  # Set DATABASE_URL to an accessible PostgreSQL database before running migrations.
  # Example (Bash): export DATABASE_URL='postgresql+psycopg://eventuser:eventpass@localhost:5432/event_booking'
  # For PowerShell use $env:DATABASE_URL = 'postgresql+psycopg://eventuser:eventpass@localhost:5432/event_booking'
  # The default Compose database does not publish its port to the host.
  alembic upgrade head
  uvicorn app.main:app --reload --port 8000
  ```
- **Frontend:**
  ```bash
  cd frontend
  npm ci
  npm run dev
  ```

---

## Environment Variables

Copy `.env.example` to `.env` if customizing local values (`.env` is gitignored):

| Variable | Description | Local Default |
|---|---|---|
| `POSTGRES_USER` | PostgreSQL username | `eventuser` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `eventpass` |
| `POSTGRES_DB` | PostgreSQL database name | `event_booking` |
| `APP_ENV` | `development`, `testing`, or `production` | `development` |
| `JWT_SECRET_KEY` | JWT signing secret (must be >=32 chars in `production`) | Local dev default |
| `DEMO_MODE` | Enable idempotent demo seeding (`false` in production) | `true` |

---

## Demo Account Credentials (Local Development Only)

- **Admin:** `admin@grabaseat.com` / `AdminPass123!`
- **Customer:** `customer@grabaseat.com` / `CustomerPass123!`

---

## API Endpoints

- `GET /api/health` — Service health check
- `POST /api/auth/register` — Register customer (`201`, `409` duplicate email, `422` invalid/role)
- `POST /api/auth/login` — Authenticate & receive JWT (`200`, `401` invalid credentials)
- `GET /api/auth/me` — Current authenticated user profile
- `POST /api/events` — Create event (Admin, `201`, `409` duplicate code)
- `GET /api/events` — List upcoming non-deleted events
- `GET /api/events/admin` — List all non-deleted events for admin console (Admin)
- `GET /api/events/search` — Filter by `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price`
- `GET /api/events/{id}` — Event details (`404` if missing/deleted)
- `PUT /api/events/{id}` — Update event (Admin)
- `DELETE /api/events/{id}` — Soft-delete event (Admin, `409` if confirmed bookings exist)
- `POST /api/events/{id}/add-seats` — Atomically add seats (Admin)
- `POST /api/events/{id}/book` — Book tickets atomically (`201`, `409` insufficient seats/past)
- `GET /api/bookings/me` — Authenticated user's booking history
- `POST /api/bookings/{id}/cancel` — Cancel booking & restore seats atomically (`200`, `403` non-owner, `409` already cancelled/started)

---

## Testing Instructions

- **Backend tests & coverage (isolated PostgreSQL in Docker):**
  ```bash
  docker compose -p grabaseat-test -f compose.test.yaml up --build --abort-on-container-exit --exit-code-from tests
  docker compose -p grabaseat-test -f compose.test.yaml down
  ```
- **Frontend tests, lint & build (local):**
  ```bash
  cd frontend
  npm test
  npm run lint
  npm run build
  npm run test:coverage
  ```
- **Frontend tests (Docker option):**
  ```bash
  docker compose -p grabaseat-test -f compose.test.yaml --profile frontend run --rm frontend-tests
  ```
- **Playwright E2E tests (with Docker app running at `http://localhost:3000`):**
  ```bash
  cd frontend
  npx playwright install chromium
  npm run test:e2e
  ```

---

## Important Architectural Decisions & Known Limitations

- **Token Storage:** JWTs are stored in `localStorage` under `grabaseat_access_token` and cleared automatically on 401/expiry. Trade-off: persists across refreshes without requiring cookie/CSRF setup, at the cost of XSS exposure if scripts were injected (mitigated by React escaping and no `dangerouslySetInnerHTML`).
- **Consistent Lock Ordering:** Both `book_tickets` and `cancel_booking` acquire `SELECT ... FOR UPDATE` on `Event` before `Booking` to prevent deadlocks under concurrent load.
- **Soft-Delete Policy:** Events with confirmed bookings return `409 Conflict` on delete; other events are soft-deleted (`deleted_at`) while preserving `event_code` uniqueness and historical records.
- **Screenshots & Test Reports:** See the screenshots below and [recorded test results](reports/test-summary.md). Results are historical and must be rerun after changes.

---

## Application Screenshots

![Application screenshot 1](docs/screenshots/Screenshot%202026-12-11%20231524.png)

![Application screenshot 2](docs/screenshots/Screenshot%202026-12-11%20231537.png)

![Application screenshot 3](docs/screenshots/Screenshot%202026-12-11%20231546.png)

![Application screenshot 4](docs/screenshots/Screenshot%202026-12-11%20231551.png)

![Application screenshot 5](docs/screenshots/Screenshot%202026-12-11%20231614.png)

![Application screenshot 6](docs/screenshots/Screenshot%202026-12-11%20231620.png)

![Application screenshot 7](docs/screenshots/Screenshot%202026-12-11%20231630.png)

## My AI Usage

- **ChatGPT:** Used for initial project planning, Docker Compose & PostgreSQL test isolation setup, FastAPI/SQLAlchemy/Alembic scaffolding, and TDD workflow setup.
- **Google Antigravity:** Used to implement the backend models, Alembic migration, auth/event/booking/cancellation services and routes, idempotent demo seeding, backend unit/integration/concurrency tests, React/TypeScript/Tailwind frontend, Vitest component tests, Playwright E2E suite, GitHub Actions CI, and documentation.
- **Verification & Limitations:** Due to a local shell execution error (`%1 is not a valid Win32 application.`) in the Antigravity environment, automated tests, Docker builds, and Git commits were not executed by that agent during initial implementation. A subsequent local report records 51 passing backend tests and 11 passing frontend tests; the original E2E run failed. See [test summary](reports/test-summary.md). The initial implementation commit combines tests and functionality, so the Git history does not establish a complete test-first sequence. ChatGPT later reviewed the repository and prepared CI, test and documentation corrections; verification of those changes is separate.
- **Developer Reflection:** *(Add your personal reflection on reviewing, testing, and explaining the architecture before final submission.)*
