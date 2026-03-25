# Frontend Roadmap

## Completed

- repository inspected
- mandatory documentation created
- frontend `.gitignore` created
- screen 1 implementation plan defined
- Expo React Native web app scaffolded
- login-first navigation implemented
- screenshot-matched Google auth screen implemented
- auth store and session bootstrap implemented
- screen 1 unit, e2e, smoke, lint, and web build validation completed
- post-login workout-management shell implemented
- workout list screen layout implemented without seeded data
- mobile-safe side menu added from the hamburger icon with the same top navigation links
- auth session persistence after reload implemented
- side menu logout implemented
- separate empty placeholder views added for Workout tabs
- real Add Workout screen implemented
- Add Workout screen remade to match the screenshot structure more closely:
  - Workout tab stays active while editing
  - add days from the top plus action
  - add exercises inside the selected day
  - screenshot-shaped header and editor flow retained
- workout submission now allows partially empty fields instead of blocking the form
- workout create form implemented with:
  - workout name
  - day rows
  - exercise name
  - sets
  - reps
  - common description
- workout creation wired to backend persistence
- workout list now loads saved workouts for the authenticated trainer
- trainer Availability screen implemented with:
  - required date selection
  - required start time
  - required end time
  - repeat-session toggle for multi-date calendar selection
  - required session name
  - create action wired to backend persistence
- frontend Docker image added
- shared local Docker compose runtime added

## Current Step

- implement the Book Slots screen shown in the next screenshots

## Next Steps

- implement the Book Slots screen with:
  - calendar selection
  - available slot list
  - slot status display
  - delete action
- keep auth gate as the mandatory app entry
- extend end-to-end coverage as new flows are added

## Master Sequence

1. Setup repos + tooling
2. Backend base (NestJS + Prisma)
3. DB schema + migrations
4. Auth (Google)
5. Post-login app shell
6. Workout list screen
7. Add/edit workout plan screen
8. Workout days management
9. Exercise row management
10. Availability screen
11. Booking screen
12. Backend workout APIs
13. Backend availability APIs
14. Backend booking APIs
15. Frontend ↔ backend integration
16. Full e2e coverage for the shown flows
17. Docker validation
18. CI/CD

## Bare-Minimum Functional List From Current Screens

1. Mandatory Google login before app entry
2. Post-login header shell with top tabs:
   - Workout
   - Client
   - Availability
   - Book Slots
   - session persists until explicit logout
   - hamburger side menu mirrors the same navigation links
3. Workout list screen:
   - allow empty state without seeded data
   - list saved workout plans from backend
   - open working add workout page from plus action
4. Placeholder tab routing:
   - Client view opens as an empty page
   - Book Slots view opens as an empty page
5. Workout plan editor:
   - title field
   - multi-day structure
   - add day
   - day name input
   - exercise rows per day
   - sets input
   - reps input
   - common description field
   - submit action
   - save to backend per authenticated trainer
6. Availability screen:
   - required date selection
   - required start time
   - required end time
   - repeat sessions toggle
   - multi-date calendar selection when repeat is on
   - required session name
   - create action
7. Book slots screen:
   - calendar-based date selection
   - list available slots
   - slot status display
   - delete slot
8. No extra features beyond the shown screens
