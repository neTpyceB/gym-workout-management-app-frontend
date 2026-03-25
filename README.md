# Gym Workout Management App Frontend

## Status

This repository now contains the implemented auth flow and the first working post-login workout flow.

Implemented now:

- Expo-based React Native app with web support
- auth-first app entry
- screenshot-matched Google sign-up screen
- screenshot-matched post-login workout-management shell
- workout list screen loading saved trainer workouts from backend
- mobile-safe hamburger side menu with the same navigation links as the top tabs
- auth session persistence after reload until explicit logout
- logout action in the side menu
- separate empty placeholder views for `Client`, `Availability`, and `Book Slots`
- working `Add Workout` page
- workout create form with workout name, days, exercises, sets, reps, and common description
- workout creation persisted to backend per logged-in trainer
- React Query auth session bootstrap from backend JWT
- Zustand auth store
- Docker image for static web delivery through Nginx
- unit, e2e, smoke, lint, and web build validation for the current implemented shell

Not implemented yet:

- real availability screen
- real booking screen
- CI/CD

## Fixed Scope

Frontend scope remains limited to the screens and flows defined by the provided screenshots and project instructions.

## Fixed Stack

- React Native
- TypeScript
- React Navigation
- Zustand
- React Query

## Current Commands

- `npm run lint`
- `npm run test`
- `npm run test:e2e`
- `npm run test:smoke`
- `npm run build:web`
- `npm run web`

## Docker

Local browser startup now uses the shared compose stack at `/Users/vadimsduboiss/Codebase/docker-compose.yml`.

- frontend URL: `http://localhost:8081`
- backend URL: `http://localhost:3000`
- postgres port: `localhost:55432`

Run from `/Users/vadimsduboiss/Codebase`:

- `docker compose up --build`

## Environment

Frontend Docker startup does not require a frontend `.env` file because the compose build pins the local API URL to `http://localhost:3000`.

If you run the frontend outside Docker, create `/Users/vadimsduboiss/Codebase/gym-workout-management-app-frontend/.env` from `.env.example` and set:

- `EXPO_PUBLIC_API_BASE_URL=http://localhost:3000`

## Source Of Truth

- screenshots provided by the user
- [`AGENTS.md`](./AGENTS.md)
- [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- [`API.md`](./API.md)
