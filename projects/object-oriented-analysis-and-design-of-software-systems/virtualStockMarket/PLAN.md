# VirtualStockMarket: decisions and what was left out

The demo is built. For how to run it, see `README.md`. The design briefs are in `files/`.

## Decisions that shaped the demo

- **Scope:** Sign in / Create account, Portfolio, Discover, Transactions, Dividends. No Orders view or route.
- **Orders:** the popover validates against cash and position, but Confirm only logs to the console. Nothing changes.
- **Prices:** simulated in the frontend, one random tick per second. No WebSocket, so the status is always "Live price".
- **Currencies:** stocks are USD, EUR or GBP, each shown in its own currency. Portfolio summary rows and the value chart are in EUR, converted with simulated rates that fluctuate. Transactions and Dividends are totalled per currency.
- **Backend:** Express (TypeScript) serving committed JSON, no database. Timestamps are stored as offsets and resolved at request time.
- **Auth:** one predefined user (`demo`) plus in-memory registration. The session is a token in `localStorage`.
- **Sign-out:** a button in the right of the nav bar, a deliberate departure from the design system, which has no account controls there.
- **Auth page:** it does not redirect when already signed in.
- **Run:** `docker compose up`, for local use only. `compose.yaml` runs the Vite dev server and the mock API, `compose.override.yaml` exposes the ports.

## Left out

- Order placement and its success confirmation.
- WebSocket, Reconnecting and Market closed states.
- Logo images (first-letter tiles are used).
- Real exchange rates and real prices (only the TradingView chart shows delayed real data).

## Known inconsistencies in the docs

- `entities.md` says the default currency is EUR while the briefs use `$` in portfolio copy. The demo uses EUR for portfolio-level amounts.
- `00-design-system.md` lists an Orders nav item and `clamp()` sizes. The demo drops Orders and uses fixed rem sizes.
- The demo's auth is a mock shortcut, not the design in `authentication_related.md`: the token is the base64 of the username (anyone can forge it), logout does not invalidate it, and passwords are stored in plain text. The READMEs do not say so yet.

## Deferred code fixes

- **Average-cost logic has no guard and exists twice.** A sell with no prior buy (or larger than the position) divides `0 / 0` and turns the currency's `realizedPnl` into `NaN`. The current data is clean; it only breaks if the generator's trade list is edited. Same logic in `server/src/summaries.ts` (`applySell`) and `server/scripts/generate-data.ts` (`applyTrade`). Preferred fix: a guard in the generator so bad data is never written.
- **Confirming an order shows nothing.** The confirm button in `OrderPopover.tsx` only logs to the console, so it looks broken to anyone trying the demo. Brief 02 specifies a confirmation state (drawn check icon, "Bought 5.6561 shares of NVDA for $1,000.00.", a Close button); the `check` icon already exists but is unused. Options: build that state labelled "demo, nothing was placed", or show a one-line "Demo only: orders are not placed." note.
- **The base currency is hard-coded as EUR.** The server sends `baseCurrency`, but the frontend uses its own `BASE_CURRENCY = 'EUR'` (`utils/currency.ts`) and `'EUR'` fallbacks in `AuthForm.tsx` and `CountUp.tsx`. The API also assumes EUR: the field is `exchangeRatesToEur`. A full fix reads `baseCurrency` from the server everywhere and sends rates relative to the base currency. Decide after the open question on deposits and currency exchange below.
- **Everything that uses the market re-renders every second.** `MarketContext` mixes static data (`config`, `assets`, `retry`) with ticking data (`prices`, `rates`), so every consumer re-renders on each tick, including `AuthForm`, `CountUp` and `MarketLoadError`. Fix: split into a rarely-changing context and a live-prices context. Not noticeable at 36 tickers.
- **A missing exchange rate is silently ignored.** `convertAmount` in `utils/currency.ts` returns the amount unchanged when a currency has no rate, so an asset in, say, CHF would be counted 1:1 as EUR and the portfolio totals would be quietly wrong. Cannot happen today (USD, EUR and GBP all have rates). Preferred fix: log a `console.warn` naming the currency.
- **Discover shows wrong info if the portfolio fails to load.** `DiscoverPage.tsx` treats a failed portfolio request as "no holdings, €0 cash", so the detail panel says "You don't own {TICKER} yet." and hides Sell even for held stocks. Portfolio already shows an error in this case. Fix: show "Couldn't load your position." instead of the position block and buttons.
- **The order popover re-registers its listeners every second.** `PriceBox` creates a new `handleClose` on every price tick, so the Escape and outside-click listeners in `OrderPopover` are removed and re-added once a second while it is open. No visible effect. Fix: wrap `handleClose` in `useCallback`.
- **There are no tests.** If tests are added, start with the pure functions that hold the money logic: `server/src/summaries.ts` (average-cost realized P/L), `server/src/pagination.ts` (no overlaps or gaps, id tie-break, invalid cursor) and `frontend/src/pages/PortfolioPage/portfolioMath.ts` (range P/L from brief 03, deposits within the range). Vitest fits both the server and the Vite frontend.

## Open design questions

- **Deposits and currency exchange are not modelled.** `entities.md` has no entity for a deposit or a currency conversion, so the ledger cannot explain the cash: the demo user deposited only EUR but holds USD and GBP cash and bought USD stocks. The generator hard-codes the final cash, and the frontend converts all cash into the stock's currency when checking a buy. To decide:
  - Can a user hold cash in more than one currency, or only in the base currency?
  - Can a user add money after registering, or is the starting cash all there is? (This decides whether `depositedAmount` and a `Deposit` entity are needed.)
  - When a stock in another currency is bought, is the conversion automatic at order time (rate stored on `Transaction`) or an explicit exchange (its own entity)?
- **`AssetHolding` is not connected to `Portfolio`.** `Portfolio` has no `holdings` field and `AssetHolding` has no `portfolio` field. It also lacks the average cost that every P/L figure needs, and its `amount` field is a share count (the demo calls it `quantity`). Brief 03 puts average cost in the base currency; the demo keeps it in the stock's own currency. To decide:
  - Which side holds the link (`Portfolio.holdings`, `AssetHolding.portfolio`, or both), consistent with `Transaction` and `Dividend`?
  - Is a holding stored, or computed from the transactions?
  - Is average cost in the base currency or the stock's currency? Align the brief and the entity.
- **The model and the demo use different names.** `currencyAmounts` / `cash`, `defaultCurrency` / `baseCurrency`, `AssetHolding.amount` / `quantity`, `Currency { id, name }` / ISO code string. `Asset` in `entities.md` has only `ticker` and `imageUrl`, while the API needs the fields listed in the briefs' "Required data" (`currency`, `previousClose`, `tradingViewSymbol`, …). Decide which vocabulary wins (model, demo, or name by name) together with the two questions above, since they may rename these anyway.
- **The endpoint docs are behind the implementation.** `docs/endpoints/*.md` lack request and response formats (`portfolio_related.md` still has a TODO) and miss `GET /config`, `GET /assets`, `GET /auth/me` and `GET /portfolio/history`; `server/README.md` is currently the more complete spec. Page sizes disagree: the docs say 20/50 (transactions) and 100–200 (dividends), the briefs and the server use 10 (max 50). The docs describe JWT, `/auth/refresh` and bcrypt; the demo has none of these. Update the formats once the model questions above are settled.
- **Leaderboards and a watchlist are promised but not in scope.** The auth page copy, taken word for word from brief 01, says the username is "Shown to other traders on leaderboards." (`AuthForm.tsx`) and lists "Build your watchlist" as step 2 (`RegisterScene.tsx`). Neither feature exists in the demo or the docs, and neither is in `docs/left_out_functionalities.md`. Decide whether they are planned: if not, change the copy and note the deviation from brief 01; if yes, list them under "Left out".
