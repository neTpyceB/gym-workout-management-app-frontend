# Frontend Architecture

## Current State

The repository contains a running Expo-based React Native application with web support.

Implemented now:

- login-first app entry
- screenshot-matched Google auth sign-up screen
- Google auth redirect initiation
- JWT callback token bootstrap
- persisted auth session restore from local storage
- screenshot-matched post-login workout-management shell
- workout tab list backed by the backend `GET /workouts`
- side drawer opened from the hamburger icon for mobile-safe access to the same top navigation links
- logout from the side drawer
- local view routing for `Workout`, `Client`, `Availability`, `Book Slots`, and `Add Workout`
- `Add Workout` form backed by backend `POST /workouts`
- static web container served by Nginx

## Current Frontend Structure

- `auth`: Google sign-in entry flow, callback token bootstrap, auth store
- `home`: protected shell, workout list, and add-workout form
- `workouts`: typed workout create/list API client
- `navigation`: auth gate through React Navigation
- `shared`: strict env loading
- `Dockerfile` + `nginx.conf`: web image build and browser delivery

## State Rules

- server state uses React Query
- client-only auth state uses Zustand
- UI logic stays minimal and non-duplicated

## Runtime Flow

1. App opens on the Google login screen.
2. Pressing the button redirects the browser to backend `GET /auth/google`.
3. Backend completes Google OAuth and redirects back with a JWT in the hash fragment.
4. Frontend validates the JWT through backend `GET /auth/me`.
5. Successful validation stores the session locally.
6. Reloading the page revalidates the stored session through `GET /auth/me`.
7. A valid stored session restores the protected app shell until explicit logout.
8. The Workout tab loads persisted trainer workouts from the backend.
9. The Add Workout view submits new workout plans through React Query and returns to the workout list after save.

## Local Container Runtime

- Compose serves the web build on `http://localhost:8081`
- The exported frontend targets backend API base URL `http://localhost:3000`
- Browser traffic never talks to internal Docker hostnames
