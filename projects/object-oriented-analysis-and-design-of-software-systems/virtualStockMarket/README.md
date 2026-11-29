# VirtualStockMarket demo

A React + TypeScript demo of the VirtualStockMarket design, backed by a mock Express server that returns predefined JSON. It illustrates the design (entities, endpoints, live prices); it is not a functional trading system.

## Run

```bash
docker compose up --build
```

Open <http://localhost:5173>. The API is also on <http://localhost:4000/api/v1>. Stop with `docker compose down`.

Without Docker (two terminals):

```bash
cd server && npm install && npm start
cd frontend && npm install && npm run dev
```

## Demo logins

- **Existing user with history:** `demo` (or `demo@virtualstockmarket.dev`) / `Demo1234!`
- **New account:** use "Create an account". It starts with €100,000 cash, no holdings, no transactions and no dividends. Accounts live in server memory and disappear on restart.
- **Sign out:** the button in the right of the nav bar.

## What is in it

- **Views:** Sign in / Create account, Portfolio, Discover, Transactions, Dividends. There is no Orders view.
- **Live prices:** simulated in the frontend (a random tick per ticker every second). There is no WebSocket, so the status always reads "Live price". The TradingView chart shows delayed real data and is context only.
- **Currencies:** stocks are priced in USD, EUR or GBP. Portfolio totals and the value chart are in EUR, using simulated exchange rates that fluctuate. Transactions and Dividends are totalled per currency and never summed.
- **Orders:** out of scope. Confirming in the order popover only logs the payload to the browser console. Validation against cash and position still works.

## Layout

- `frontend/`: Vite, React, TypeScript, plain CSS. `src/api` holds the typed API layer, `src/contexts` the auth and market (simulated feed) state.
- `server/`: Express, TypeScript, run with `tsx`. Data is committed in `server/data/`, generated once by `server/scripts/generate-data.ts` (`npm run generate`). Timestamps are stored as offsets and resolved at request time, so "Today" and "Yesterday" stay accurate. See `server/README.md` for the endpoints.
- `compose.yaml` runs the demo for local use (the Vite dev server and the mock API); it is not a production setup. `compose.override.yaml` exposes the ports, bound to `127.0.0.1`.
- `files/` and `PLAN.md`: the design briefs and the build decisions.
