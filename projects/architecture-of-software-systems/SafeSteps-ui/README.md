# SafeSteps UI mockup

A React + TypeScript mockup of the SafeSteps **Sign in** and **Create account** views, backed by a small Spring Boot API that keeps accounts in memory. It shows the design; it is not the real authentication service (no JWT, cookies or refresh yet).

## Run

```bash
docker compose up --build
```

Open <http://localhost:5173>. The API is also on <http://localhost:4000/api/v1>. Stop with `docker compose down`.

Without Docker (two terminals):

```bash
cd server && mvn spring-boot:run
cd frontend && npm install && npm run dev
```

## Demo

- **Existing account:** `demo` / `Demo1234!`
- **New account:** "Create an account". Accounts live in server memory and disappear on restart.
- After a successful request the form only shows a confirmation line; there is no signed-in view yet.

## API

| Method | Path | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/v1/auth/login` | `{username, password}` | 200 `{username}` | 401 wrong credentials |
| POST | `/api/v1/auth/register` | `{username, password}` | 201 `{username}` | 400 invalid fields, 409 username taken |

Errors look like `{message, fieldErrors}`. Username: 3–30 characters of letters, numbers, dot, dash, underscore (case-insensitive unique). Password: 8–128 characters, stored as a BCrypt hash. The same rules are checked in `frontend/src/pages/AuthPage/AuthView/authValidation.ts`.

## Layout

- `frontend/`: Vite, React, TypeScript, plain CSS. Sources in `src/`, fonts and SVGs in `public/`.
- `server/`: Spring Boot, Java 21, Maven.
