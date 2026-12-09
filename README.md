# Sweety

Sweety is a blood glucose tracker for diabetes patients and their assigned doctors. Patients will be able to record up to four readings per day, review daily and monthly summaries, and visualize trends. Doctors will have read-only access to reports for patients assigned to them.

## Project status

Phase 11 is complete: the full patient and doctor feature set is implemented, tested, and containerized. Docker Compose starts PostgreSQL, applies migrations, loads repeatable demo data, launches the Express API, and serves the production React build through Nginx on port 5173.

## Repository structure

```text
.
|-- client/sweety/   React and Vite frontend
|-- server/          Node.js and Express API
|-- prisma/          PostgreSQL schema, migrations, and demo seed script
|-- Dockerfile       API build and database setup image
|-- docker-compose.yml  Complete local container stack
|-- package.json     Shared workspace commands
`-- README.md
```

The frontend currently remains in the generated `client/sweety` directory so the existing uncommitted Vite scaffold is preserved. It is exposed as the `@sweety/client` npm workspace.

## Prerequisites

- Node.js 22.18 or newer
- npm 10 or newer
- PostgreSQL 15 or newer

Alternatively, Docker Desktop with Docker Compose can run the complete stack without a local Node.js or PostgreSQL installation.

## Install

From the repository root:

```bash
npm install
```

Copy `.env.example` to `.env`, then update `DATABASE_URL` if your PostgreSQL credentials or database name differ:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sweety?schema=public"
APP_TIMEZONE="Asia/Kolkata"
PORT=3000
JWT_SECRET="replace-with-a-long-random-secret-at-least-32-characters"
NODE_ENV="development"
```

The optional Compose overrides in `.env.example` control the PostgreSQL credentials and exposed ports. The defaults use PostgreSQL on `5432`, the API on `3000`, and the frontend on `5173`.

Create the empty `sweety` database, apply the committed migration, and load demo data:

```bash
npm run db:deploy
npm run db:seed
```

For future schema changes during development, use `npm run db:migrate` to create and apply a new migration. Run `npm run db:generate` after pulling schema changes.

## Demo data

The repeatable seed creates these accounts with the password `DemoPass123!`:

| Role    | Email                    | Assignment                                  |
| ------- | ------------------------ | ------------------------------------------- |
| Doctor  | `doctor@sweety.test`     | Assigned to Aarav Sharma                    |
| Patient | `patient@sweety.test`    | Aarav Sharma                                |
| Patient | `unassigned@sweety.test` | Meera Iyer; not assigned to the demo doctor |

It also creates sample September and October 2026 readings. Passwords are hashed with bcrypt at cost factor 12 before storage.

## Authentication API

| Method | Endpoint             | Access        | Purpose                                         |
| ------ | -------------------- | ------------- | ----------------------------------------------- |
| `POST` | `/api/auth/register` | Public        | Create a patient account and start a session    |
| `POST` | `/api/auth/login`    | Public        | Log in a patient or doctor                      |
| `POST` | `/api/auth/logout`   | Public        | Clear the current session cookie                |
| `GET`  | `/api/auth/me`       | Authenticated | Return the logged-in user without password data |

Registration accepts `name`, `email`, and `password`. It rejects unknown properties, so a public caller cannot inject a doctor role. Authentication is stored in the HTTP-only `sweety_session` cookie with `SameSite=Lax`; production mode additionally enables the `Secure` flag.

## Reading API

All reading endpoints require an authenticated patient session. Doctor accounts receive `403 Forbidden`, and ownership-scoped updates and deletes return `404` for another patient's records so the API does not reveal whether those records exist.

| Method   | Endpoint                        | Purpose                                     |
| -------- | ------------------------------- | ------------------------------------------- |
| `GET`    | `/api/readings?page=1&limit=20` | List the patient's readings with pagination |
| `POST`   | `/api/readings`                 | Create a reading                            |
| `PATCH`  | `/api/readings/:id`             | Edit one or more reading fields             |
| `DELETE` | `/api/readings/:id`             | Delete a reading                            |

Create and edit payloads use date-only ISO values and one of the four slot identifiers:

```json
{
  "date": "2026-10-15",
  "slot": "AFTER_LUNCH",
  "value": 148
}
```

Valid slots are `MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, and `AFTER_DINNER`. Values must be whole numbers from 40 through 600 mg/dl, dates cannot be in the future, and each patient can have only one reading per slot and at most four readings per date. Pagination defaults to 20 items and accepts a maximum limit of 100.

## Report API

All report endpoints currently require an authenticated patient session and use only that patient's readings.

| Method | Endpoint                                     | Range                                                 |
| ------ | -------------------------------------------- | ----------------------------------------------------- |
| `GET`  | `/api/reports/daily?date=2026-10-15`         | Selected date                                         |
| `GET`  | `/api/reports/month-to-date?date=2026-10-15` | First of the selected month through the selected date |
| `GET`  | `/api/reports/monthly?date=2026-10-15`       | Complete previous calendar month                      |
| `GET`  | `/api/reports/chart?month=2026-10`           | Chronological readings in the selected month          |

Summary responses contain `highest`, `lowest`, `average`, and `count`. Averages are rounded to one decimal place. Empty reports return `null` for the three glucose statistics and zero for `count`. Daily reports also return their readings in clinical slot order; chart data is ordered by date and then slot.

## Doctor API

Doctor endpoints require an authenticated `DOCTOR` account. Every patient-specific request verifies an assignment first. Unassigned and nonexistent patient IDs both return `404 Patient not found` so the API does not disclose other accounts.

| Method | Endpoint                                                                | Purpose                        |
| ------ | ----------------------------------------------------------------------- | ------------------------------ |
| `GET`  | `/api/doctor/patients?page=1&limit=20`                                  | List assigned patients         |
| `GET`  | `/api/doctor/patients/:patientId/readings?page=1&limit=20`              | View patient readings          |
| `GET`  | `/api/doctor/patients/:patientId/reports/daily?date=2026-10-15`         | View the daily report          |
| `GET`  | `/api/doctor/patients/:patientId/reports/month-to-date?date=2026-10-15` | View the month-to-date report  |
| `GET`  | `/api/doctor/patients/:patientId/reports/monthly?date=2026-10-15`       | View the previous-month report |
| `GET`  | `/api/doctor/patients/:patientId/reports/chart?month=2026-10`           | View monthly chart data        |

No doctor mutation routes are exposed. Doctors cannot add, edit, or delete patient readings.

## Frontend authentication

The React client provides these routes:

| Route              | Access                                                |
| ------------------ | ----------------------------------------------------- |
| `/login`           | Signed-out users; accepts patient and doctor accounts |
| `/register`        | Signed-out users; always creates a patient account    |
| `/dashboard`       | Authenticated patients only                           |
| `/doctor/patients` | Authenticated doctors only                            |

The client restores the current session through `/api/auth/me`, sends authentication cookies with every API request, and redirects authenticated users to the workspace matching their role. Protected pages show a retry state when the API is unavailable. During local development, Vite proxies `/api` to `http://localhost:3000`, so no permissive CORS configuration is required.

## Frontend readings

The patient dashboard provides a date-aware reading form and a paginated history table. Patients can create a reading, select an existing daily reading to edit it, or delete one after an explicit confirmation step. Successful mutations refresh both the daily view and reading history.

Client-side validation mirrors the API rules for required values, whole numbers from 40 through 600 mg/dl, and future dates. Database-dependent rules such as duplicate slots and the four-reading daily limit are enforced by the API and displayed beside the form using the server's field-level message.

## Frontend reports

The patient dashboard loads three summaries for its selected date: the selected day, the first of that month through the selected date, and the complete previous calendar month. Each populated report shows its average, lowest value, highest value, and reading count; periods without readings show a friendly empty state.

The Recharts line chart plots every reading in chronological order for the selected date's month. Its tooltip identifies the date and time slot, and the chart provides dedicated loading, error, and empty states. Creating, editing, or deleting a reading invalidates the report cache so the statistics and chart refresh automatically.

## Doctor workspace

The `/doctor/patients` workspace presents a paginated directory containing only patients assigned to the logged-in doctor. Selecting a patient loads that patient's read-only daily readings, report summaries, monthly trend, and paginated history. Changing the report date updates all range-based reports, and changing directory pages selects the first patient on the new page.

Doctors have no mutation controls in the interface. Every request uses the assignment-protected doctor API rather than the patient's own endpoints, so manually changing a patient identifier cannot expose an unassigned patient.

## Run with Docker

Copy `.env.example` to `.env` and replace `JWT_SECRET` before sharing or deploying the stack. Then build and start every service:

```bash
docker compose up --build
```

Open `http://localhost:5173`. Compose waits for PostgreSQL, applies the committed migration, runs the repeatable seed, waits for the API health check, and then starts the Nginx frontend. The demo accounts listed above are ready to use.

Stop the containers while preserving database data:

```bash
docker compose down
```

To also remove the PostgreSQL volume and start with a clean seeded database next time:

```bash
docker compose down -v
```

The Compose configuration defaults to `NODE_ENV=development` because it is served over local HTTP. For a public deployment, terminate TLS in front of the web container, set `NODE_ENV=production` to enable secure cookies, and provide strong `JWT_SECRET` and PostgreSQL credentials through the deployment platform rather than committing them.

## Run locally

Run the following commands from the repository root—the folder containing the main `package.json`.

To start the frontend and backend together:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`. The API runs at `http://localhost:3000`, with a health check at `GET /api/health`.

To start only the backend from the repository root:

```bash
npm run dev:server
```

The equivalent command from inside the backend folder is:

```bash
cd server
npm run dev
```

To start only the frontend from the repository root, preferably in a second terminal:

```bash
npm run dev:client
```

The equivalent command from inside the frontend folder is:

```bash
cd client/sweety
npm run dev
```

## Quality checks

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build
npm run db:validate
npm test
docker compose config
```

API tests cover authentication, role authorization, reading validation, ownership isolation, pagination, editing, deletion, report calculations, doctor assignments, concealed unassigned patients, and read-only doctor access without requiring a live database. React Testing Library tests cover the reading form, report summaries, assigned-patient selection, patient-directory pagination, and empty states.

## Architecture

- React, Vite, TypeScript, React Router, TanStack Query, and React Hook Form
- Express and TypeScript with schema validation at the API boundary
- PostgreSQL and Prisma with database constraints for reading integrity
- HTTP-only cookie authentication with patient and doctor roles
- Read-only doctor access restricted to explicitly assigned patients
- Vitest, Supertest, and React Testing Library

## Notes

### Assumptions

- Public sign-up creates patient accounts only. For this version, doctor accounts and doctor–patient assignments are created by the seed script or directly in the database.
- A patient can be assigned to more than one doctor, but a doctor can only view patients assigned to them.
- Reading dates are treated as calendar dates in `APP_TIMEZONE`, and future readings are not allowed.
- Cookie sessions last seven days. Full session management, such as viewing and revoking active sessions, is outside the current scope.

### What I would improve with more time

I would first add an admin interface. Right now, doctor accounts and patient assignments are managed through the seed data or database, which works for this project but is not a practical real-world flow. An admin should be able to create or approve doctor accounts and assign, reassign, or remove patients without touching the database.

After that, I would focus on making the application easier to scale and operate: stronger session management, rate limiting, audit logs for doctor access, monitoring, and better deployment configuration. On the product side, useful additions would be glucose targets, reminders, CSV or PDF exports, and notifications. I would also add end-to-end and accessibility tests before treating it as production-ready.
