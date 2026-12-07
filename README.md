# Sweety

Sweety is a blood glucose tracker for diabetes patients and their assigned doctors. Patients will be able to record up to four readings per day, review daily and monthly summaries, and visualize trends. Doctors will have read-only access to reports for patients assigned to them.

## Project status

Phase 1 is complete: the React client and Express API are scaffolded with TypeScript, ESLint, Prettier, and shared workspace commands. Database, authentication, readings, reports, and doctor access will be added in later phases.

## Repository structure

```text
.
|-- client/sweety/   React and Vite frontend
|-- server/          Node.js and Express API
|-- prisma/          Reserved for the PostgreSQL schema and seed script
|-- package.json     Shared workspace commands
`-- README.md
```

The frontend currently remains in the generated `client/sweety` directory so the existing uncommitted Vite scaffold is preserved. It is exposed as the `@sweety/client` npm workspace.

## Prerequisites

- Node.js 22 or newer
- npm 10 or newer

PostgreSQL and Docker are not required until the database phase.

## Install

From the repository root:

```bash
npm install
```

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
```

Automated tests will be introduced with the authentication and reading features, where they can exercise meaningful behavior.

## Planned architecture

- React, Vite, TypeScript, React Router, TanStack Query, and React Hook Form
- Express and TypeScript with schema validation at the API boundary
- PostgreSQL and Prisma with database constraints for reading integrity
- HTTP-only cookie authentication with patient and doctor roles
- Read-only doctor access restricted to explicitly assigned patients
- Vitest, Supertest, and React Testing Library

## Notes

- Public registration will create patient accounts only. Doctor accounts will be seeded or created through a future administrative process.
- A patient may be assigned to more than one doctor.
- Reading dates will be stored as PostgreSQL `DATE` values and exchanged as `YYYY-MM-DD` strings to avoid UTC date shifts.
- Report ranges will be inclusive, and an empty report will return a count of zero with nullable summary values.
- With more time, the project would add refresh-token rotation, audit logs for doctor access, accessibility testing, and end-to-end browser tests.
