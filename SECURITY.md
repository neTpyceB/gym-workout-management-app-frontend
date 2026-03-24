# Frontend Security

## Current State

Implemented now:

- no access to the app shell before auth completion
- JWT bootstrap from backend callback hash
- failed auth validation returns the user to the login screen
- no token persistence has been added yet
- frontend build contains no Google secret material

## Verified Now

- login screen is the first visible screen in browser startup
- callback token validation gates entry into the protected shell
- invalid callback validation keeps the app outside the protected shell
- local Docker delivery exposes only static frontend assets on port `8081`
