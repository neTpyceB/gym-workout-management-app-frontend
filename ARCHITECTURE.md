# Frontend Architecture

## Current State

The repository contains a running Expo-based React Native application with web support.

Implemented now:

- login-first app entry
- screenshot-matched Google auth sign-up screen
- Google auth redirect initiation
- JWT callback token bootstrap
- protected post-login shell placeholder
- static web container served by Nginx

## Current Frontend Structure

- `auth`: Google sign-in entry flow, callback token bootstrap, auth store
- `home`: protected placeholder shell after successful login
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
5. Successful validation opens the protected app shell.

## Local Container Runtime

- Compose serves the web build on `http://localhost:8081`
- The exported frontend targets backend API base URL `http://localhost:3000`
- Browser traffic never talks to internal Docker hostnames
