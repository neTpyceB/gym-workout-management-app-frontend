# Frontend Security

## Current State

No frontend security controls are implemented yet because no application code exists.

## Required Security Model

- Google Sign-In only
- Short-lived JWT usage only
- No refresh-token fallback logic
- Role-aware route and screen access
- No access to protected data without valid authentication
- No insecure default storage decisions
- Strict client-side input validation for forms before request submission

## Verification Requirements

Once implementation starts, validate:

- authenticated entry flow
- unauthorized access rejection
- role-based visibility
- secure token handling choices
- form validation for workout, availability, and booking inputs

## Constraint

Security documentation must track the real implementation state and not describe controls that are not yet present.
