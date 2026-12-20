# SafeSteps UI mockup

A React + TypeScript mockup of the SafeSteps **Sign in**, **Create account** and **Report a problem** and operator **Incidents** views (plus an empty Dashboard and a navigation bar), backed by a small Spring Boot API that keeps accounts and reports in memory. It shows the design; it is not the real service (no JWT or refresh token).

## Run

```bash
docker compose up --build
```

Open <http://localhost:5173>. If another project's containers already use ports 4000 or 5173 (for example virtualStockMarket), stop them first or change the ports in `compose.override.yaml`. The API is also on <http://localhost:4000/api/v1>. Stop with `docker compose down`.

Without Docker (two terminals):

```bash
cd server && mvn spring-boot:run
cd frontend && npm install && npm run dev
```

## Demo

- **Existing account:** `demo` / `Demo1234!`
- **New account:** "Create an account". Accounts live in server memory and disappear on restart.
- **Report a problem:** pick a photo (JPEG or PNG, one, up to 10 MB). Latitude, longitude and the time are read from the photo's EXIF data when it has them; otherwise enter the coordinates or use "Use my location". The time is editable, not in the future and at most 7 days back. Reports live in server memory; photos are written to `server/uploads/` (a stand-in for object storage).

## API

| Method | Path | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/v1/auth/login` | `{username, password}` | 200 `{username}` | 401 wrong credentials |
| POST | `/api/v1/auth/register` | `{username, password}` | 201 `{username}` | 400 invalid fields, 409 username taken |
| GET | `/api/v1/auth/me` | | 200 `{username}` | 401 not signed in |
| POST | `/api/v1/auth/logout` | | 204 | |
| POST | `/api/v1/filed-problems` | multipart: `image`, `problemType`, `latitude`, `longitude`, `occurredAt` (ISO instant) | 201 `{id, occurredAt, problemType}` | 400 invalid fields, 401 not signed in |

Login and register set an HttpOnly cookie `SAFESTEPS_SESSION` holding a random token that the server keeps in memory (a stand-in for the real JWT); it is not marked `Secure` because the mock runs over plain HTTP.

Errors look like `{message, fieldErrors}`. Username: 3–30 characters of letters, numbers, dot, dash, underscore (case-insensitive unique). Password: 8–128 characters, stored as a BCrypt hash. The same rules are checked in `frontend/src/pages/AuthPage/AuthView/authValidation.ts`.

## Known shortcuts

- **Incidents are mock data.** The server has no GET or PATCH for filed problems, and `FiledProblem` has no `resolutionStatus` there yet. The Incidents page reads `frontend/src/api/mockIncidents.ts`.
- **Status changes live in browser memory.** `advanceResolutionStatus` in `frontend/src/api/incidents.ts` changes the status in a module-level list: it survives leaving the page, not a reload.
- **Forward-only is enforced only in the UI.** A real PATCH endpoint must reject skipping a step and going back (NEW → ACKNOWLEDGED → IN_PROGRESS → RESOLVED).

## Layout

- `frontend/`: Vite, React, TypeScript, plain CSS. Sources in `src/`, fonts and SVGs in `public/`.
- `server/`: Spring Boot, Java 21, Maven.
