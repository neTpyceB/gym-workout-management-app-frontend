# Frontend Make Targets

## Current State

No `Makefile` exists yet. The current command surface is npm-based:

- `npm run lint`
- `npm run test`
- `npm run test:e2e`
- `npm run test:smoke`
- `npm run build:web`
- `npm run web`

Shared container commands:

- from `/Users/vadimsduboiss/Codebase`: `docker compose up --build`
- from `/Users/vadimsduboiss/Codebase`: `docker compose down -v`

This document must be replaced or updated if a real `Makefile` is added.
