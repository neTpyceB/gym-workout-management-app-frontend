# Frontend API Contract Notes

## Current State

No frontend API client exists yet.

## Required Backend Surface

The frontend is expected to consume these backend areas:

- `POST /auth/google`
- workout plan CRUD endpoints
- exercise CRUD endpoints
- availability slot create, update, delete, and list endpoints
- booking create and list endpoints

## Frontend Contract Rules

- All requests and responses must be strictly typed.
- All server interactions must go through React Query.
- Protected endpoints must require a valid JWT.
- Role-based visibility must reflect backend authorization rules.

## Constraint

This file documents the expected contract surface only. It must be updated to match the real backend API once implementation begins.
