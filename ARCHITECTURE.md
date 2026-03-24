# Frontend Architecture

## Current State

No application code exists yet in this repository.

## Planned Frontend Structure

The frontend will be implemented as a minimal React Native TypeScript application with these feature boundaries:

- `auth`: Google sign-in entry flow
- `workouts`: list, create, edit, delete workout plans
- `availability`: manage trainer time slots
- `bookings`: list slots and create bookings
- `navigation`: role-aware screen structure
- `shared`: typed API client, query setup, theme primitives, form utilities

## State Rules

- Server state must use React Query.
- Client-only UI state must use Zustand only where React state is insufficient.
- No duplicated UI logic.
- No fallback behavior for invalid or partial states.

## Screen Set

Only these screens are allowed:

- Sign Up (Google)
- Workout List
- Add/Edit Workout
- Availability
- Booking

## Integration Rules

- Authentication must rely on Google OAuth and backend-issued JWT.
- Role-based visibility must be enforced from backend identity and authorization data.
- All API access must use strictly typed request and response models.

## Validation Requirement

This architecture is planned only. It becomes authoritative for implementation once screenshots are provided and code work starts.
