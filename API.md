# Frontend API Contract Notes

## Current State

The frontend currently consumes these implemented auth endpoints:

- `GET /auth/google`
- `GET /auth/me`
- callback redirect from `GET /auth/google/callback`
- `GET /workouts`
- `POST /workouts`
- `POST /availability`

## Current Frontend Contract

- `GET /auth/google?redirectUri=<frontend-origin>`
- `GET /auth/me` with `Authorization: Bearer <jwt>`
- `GET /workouts` with `Authorization: Bearer <jwt>`
- `POST /workouts` with `Authorization: Bearer <jwt>`
- `POST /availability` with `Authorization: Bearer <jwt>`
- backend callback returns a JWT in the URL hash fragment
- Docker-local frontend is built against `http://localhost:3000`
- workout payload shape:
  - `name`
  - `description`
  - `days[]`
  - `days[].name`
  - `days[].exercises[]`
  - `days[].exercises[].name`
  - `days[].exercises[].sets`
  - `days[].exercises[].reps`
- availability payload shape:
  - `dates[]`
  - `startTime`
  - `endTime`
  - `sessionName`

Booking contract is not implemented yet.
