# Sweety

Sweety is a blood glucose tracker for diabetes patients and their assigned doctors. Patients will be able to record up to four readings per day, review daily and monthly summaries, and visualize trends. Doctors will have read-only access to reports for patients assigned to them.

## Project status

Phase 11 is complete: the full patient and doctor feature set is implemented, tested, and containerized. Docker Compose starts PostgreSQL, applies migrations, loads repeatable demo data, launches the Express API, and serves the production React build through Nginx on port 5174.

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

The optional Compose overrides in `.env.example` control the PostgreSQL credentials and exposed ports. The defaults use PostgreSQL on `5432`, the API on `3000`, and the frontend on `5174`.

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

Open `http://localhost:5174`. Compose waits for PostgreSQL, applies the committed migration, runs the repeatable seed, waits for the API health check, and then starts the Nginx frontend. The demo accounts listed above are ready to use.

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

Start the client and server together:

```bash
npm run dev
```

The frontend currently runs at `http://localhost:5174`. The API runs at `http://localhost:3000`, with a health check at `GET /api/health`. Port 5174 is temporary; the frontend will return to Vite's default port 5173 in a later phase.

Run either application independently:

```bash
npm run dev:client
npm run dev:server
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

## Planned architecture

- React, Vite, TypeScript, React Router, TanStack Query, and React Hook Form
- Express and TypeScript with schema validation at the API boundary
- PostgreSQL and Prisma with database constraints for reading integrity
- HTTP-only cookie authentication with patient and doctor roles
- Read-only doctor access restricted to explicitly assigned patients
- Vitest, Supertest, and React Testing Library

## Notes

- Public registration will create patient accounts only. Doctor accounts will be seeded or created through a future administrative process.
- Passwords must contain 8–72 characters. The upper bound avoids bcrypt's silent input truncation behavior.
- Sessions last seven days. Logging in again replaces the browser's current session cookie; server-side session revocation is outside the current scope.
- A patient may be assigned to more than one doctor.
- Email addresses will be normalized to lowercase by the authentication service before storage; the database unique index then prevents duplicates.
- The database enforces values from 40 through 600 mg/dl, one reading per patient/date/slot, and distinct users in a doctor-patient assignment. Application services will additionally verify that assignment members have the correct roles.
- Reading dates will be stored as PostgreSQL `DATE` values and exchanged as `YYYY-MM-DD` strings to avoid UTC date shifts.
- The API decides whether a date is in the future using `APP_TIMEZONE`, rather than the server machine's local timezone.
- Report ranges will be inclusive, and an empty report will return a count of zero with nullable summary values.
- Docker Compose runs migrations and the repeatable seed before starting the API. Its named PostgreSQL volume persists across ordinary `docker compose down` commands.
- Prisma 7.10.1 currently pins a development-time configuration dependency with a published ReDoS advisory. npm offers only an unsupported Prisma 6 downgrade; this should be revisited when Prisma publishes a compatible update. The affected configuration parser is not exposed through the running API.
- With more time, the project would add refresh-token rotation, audit logs for doctor access, accessibility testing, and end-to-end browser tests.
