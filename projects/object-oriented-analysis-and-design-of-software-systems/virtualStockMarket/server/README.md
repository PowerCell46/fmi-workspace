# VirtualStockMarket mock server

Express + TypeScript server that serves predefined JSON from `data/`. No database, no real logic. State is in memory only (registered users are lost on restart).

Run: `npm install && npm start` (port 4000, override with `PORT`). Latency per response: `MOCK_LATENCY_MS` (default 250).
Regenerate the data: `npm run generate` (deterministic, rewrites `data/*.json`).

Demo user: `demo` or `demo@virtualstockmarket.dev`, password `Demo1234!`. Any newly registered user starts with 100,000 EUR cash and no holdings, transactions or dividends.

Auth: send `Authorization: Bearer <token>` (the token is the base64 of the username).

## Endpoints (`/api/v1`)

| Method and path | Auth | Returns |
|---|---|---|
| `GET /config` | no | `{ startingCash, baseCurrency, exchangeRatesToEur: { USD, GBP } }` (value of one unit in EUR) |
| `GET /assets` | no | `Asset[]` (all tradable stocks, grouped by sector) |
| `POST /auth/login` `{ username, password }` | no | `{ token, user }` or 401 |
| `POST /auth/register` `{ username, email, password }` | no | 201 `{ token, user }`, 400 with `fieldErrors`, 409 taken username or email |
| `GET /auth/me` | yes | `{ id, username, email }` |
| `POST /auth/logout` | yes | 204 |
| `GET /portfolio` | yes | `{ baseCurrency, cash[], holdings[] }` |
| `GET /portfolio/history` | yes | hourly `PortfolioValuePoint[]`, oldest first |
| `GET /transactions?cursor=&limit=10` | yes | `{ items, nextCursor }` |
| `GET /transactions/summary` | yes | per currency `{ currency, trades, spentOnBuys, receivedFromSells, realizedPnl }` |
| `GET /dividends?cursor=&limit=10` | yes | `{ items, nextCursor }` |
| `GET /dividends/summary` | yes | per currency `{ currency, payouts, totalReceived }` |

Timestamps are computed at request time from stored offsets, so the data never looks stale.
