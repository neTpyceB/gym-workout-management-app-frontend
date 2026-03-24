# Frontend API Contract Notes

## Current State

The frontend currently consumes these implemented auth endpoints:

- `GET /auth/google`
- `GET /auth/me`
- callback redirect from `GET /auth/google/callback`

## Current Frontend Contract

- `GET /auth/google?redirectUri=<frontend-origin>`
- `GET /auth/me` with `Authorization: Bearer <jwt>`
- backend callback returns a JWT in the URL hash fragment
- Docker-local frontend is built against `http://localhost:3000`

Workout, availability, and booking contracts are not implemented yet.
