# View: Discover

Prerequisite: `00-design-system.md`. The **stock detail panel** and **order popover** defined here are reused unchanged by `03-portfolio.md`, so build them as standalone components.

## Design rationale

- **List left, stock right.** All tradable assets (20–50) are always visible on the left, grouped by sector, so browsing is a scan. Clicking a stock swaps the right side without leaving the page.
- **Price and action together.** The live price, its status, your position and the Buy/Sell buttons sit in one box next to the chart. The price the user sees next to the button is the price TransactionService charges.
- **The order is a popover, not a page.** Trading stays in context: the popover opens under the buttons, amount-first, with quick picks.
- **Sell only appears when you own the stock.** There is no dead button and no "you don't own this" error after the click.

## Data flow

- **List and header data:** each Asset's `ticker`, `imageUrl`, TradingView symbol, name, sector, industry, `previousClose`, market cap, dividend yield and shares outstanding (from the 10-minute metadata cron).
- **Live prices:** while Discover is open, subscribe over the user's WebSocket to the tickers shown in the list (all 20–50); unsubscribe on leave. The selected stock's price in the detail panel is the same live value.
- **Day change:** `(livePrice − previousClose) / previousClose`.
- **Position:** the user's holding in the selected ticker (quantity and average cost) and the user's cash balance, both needed by the detail panel and the popover.

## Layout (desktop, ≥ 900px)

- The page is a fixed-height app view: `html, body, #root { height: 100% }`, `body { overflow: hidden }`.
- Shell: a CSS grid `21rem | minmax(0, 1fr)`, full height, padding-top `5.25rem` (clears the floating menu). The **list and the detail scroll independently** (`overflow-y: auto`, `min-height: 0`).
- **List column:** padding `0.5rem 0.75rem 6rem 1rem`, border-right `1px --line`, thin scrollbar in `--line`.
- **Detail column:** padding `0.5rem clamp(1rem, 2.5vw, 2rem) 6rem`.
- Nav active item: **Discover**.
- On first load, the **first stock in the list** is selected.

## Stock list

- Title: "Discover" (`1.5rem`, 600, `-0.02em`, margin `0.5rem 0.75rem 1rem`).
- Assets are **grouped by sector**, in the order sectors first appear. Each group has a sticky heading: `position: sticky; top: -0.5rem`, background `--bg`, padding `0.75rem 0.75rem 0.375rem`, `0.75rem`, 500, `--text-3`, sentence case. Groups are `0.75rem` apart.
- **Row**, a `<button>`: a grid `1.75rem | 1fr | auto`, gap `0.75rem`, padding `0.5rem 0.75rem`, radius `--r-ctl`, `1px` transparent border.
  - Small logo tile.
  - Ticker (600, `0.9375rem`) above the company name (`0.8125rem`, `--text-3`, single line with ellipsis).
  - Right-aligned: the live price (flashing, `0.9375rem`) above the day change in % (`0.8125rem`).
- Row states:
  - Hover: background `--panel`.
  - Selected: background `--panel` and border `--line-hover`, with `aria-current="true"`.
- There is no search, filter or sorting.

## Detail panel (reusable component)

When the selection changes, the panel re-mounts and fades in (`fade`, 0.35s). Any open popover closes.

### Header

A flex row (gap `1rem`, padding `0.5rem 0 1.25rem`) with the large logo (`3rem`), the company name (`1.5rem`, 600, `-0.02em`) and a meta line below it: "{TICKER}, {industry}" (`0.8125rem`, `--text-3`).

### Body grid

`minmax(0, 1fr) | 18rem`, gap `1.25rem`, `align-items: start`:
- **Left:** the TradingView Advanced Chart widget (config in `00`).
- **Right, the side column:** a flex column with gap `1.25rem` containing the price box and the stats list.

### Price box

Background `--panel`, border `1px --line`, radius `--r-box`, padding `1.25rem`. A flex column (gap `0.25rem`) containing, in order:

1. "Price" label (`0.8125rem`, `--text-3`).
2. Live price, hero size (`2.25rem`, 600, line-height 1.1, `-0.03em`), with the flash.
3. Day change as an amount with the percent: "+$4.79 (+2.14%)".
4. The price status line (Live / Reconnecting / Market closed).
5. **Position block**, separated by a top hairline (margin-top `1rem`, padding-top `1rem`):
   - If the user **holds** the stock: a "Your position" label (`0.8125rem`, 500, `--text-2`), then rows (flex, space-between, `0.875rem`, gap `0.375rem`; terms in `--text-3`):
     - Shares (up to 4 decimals)
     - Avg cost
     - Market value (shares × live price)
     - **P/L**, separated by a hairline above it (padding-top `0.5rem`). The term is `--text-2` and the value is weight 600 in gain/loss color: "+$5,424.00 (+34.35%)". It is computed as `(live − avgCost) × shares`, with the percent as `(live − avgCost) / avgCost`. It updates live.
   - If the user **doesn't hold** it: one line, "You don’t own {TICKER} yet." (`0.875rem`, `--text-3`).
6. Actions (margin-top `0.75rem`):
   - Holding: a two-column grid (gap `0.5rem`) with **Buy** (primary) and **Sell** (secondary).
   - Not holding: **only Buy**, at full width. **Do not render a Sell button at all.**
   - Both are disabled whenever trading isn't allowed (see the price status rule in `00`).
   - Clicking a button opens the order popover for that side. Clicking the same button again closes it; clicking the other one switches sides.

### Stats list (below the price box)

A definition list with a top hairline. Each row is a flex row with space-between, padding `0.6875rem 0`, a bottom hairline, `0.875rem`; terms in `--text-3`.

| Term | Value |
|---|---|
| Previous close | currency |
| Market cap | `$3.43T` / `$812.50B` / `$450.2M` (computed from shares outstanding × live price, or the cron's `marketCap`) |
| Dividend yield | `0.44%`, or "None" when zero or missing |
| Shares outstanding | `15.00B` style |

### About section (Discover only, not reused on Portfolio)

Below the body grid: max-width `46rem`, margin-top `2.5rem`, padding-top `1.5rem`, top hairline.
- Heading "About {company name}" (`1rem`, 600).
- `longBusinessSummary` (`0.9375rem`, `--text-2`). Clamp it to 4 lines with a "Read more" text link if it's long.
- "{sector}, {industry}" (`0.8125rem`, `--text-3`).

## Order popover (reusable component)

- **Anchoring:** positioned absolutely under the actions row (`top: calc(100% + 0.5rem)`, left and right 0, `z-index: 20`). The actions row is `position: relative`.
- **Surface:** background `--panel-2`, border `1px --line-hover`, radius `--r-box`, padding `1rem`, animation `pop` (0.25s, `--ease-out`, transform-origin top).
- **Closing:** on Escape, on the close button, or on a click outside the popover and the actions row.
- `role="dialog"`, labelled "{Buy|Sell} {TICKER}". Focus goes to the amount input when it opens.

### Contents (top to bottom)

1. **Header row:** "{Buy|Sell} {TICKER}" (600) and a `2rem` square close button (a stroke X icon, `--text-2`, turning `--text` on a `--panel-2` hover background).
2. **Quick picks:** three equal buttons (gap `0.375rem`, height `2.25rem`, `1px --line-hover` border, radius `0.5rem`, `0.875rem`, tabular). Hover border `--text-3`. Selected (`aria-pressed`): border `--accent`, background `--panel`.
   - Buy: **$100 · $500 · $1,000** (fill the amount field).
   - Sell: **25% · 50% · All** of the position, converted to its current value (fill the amount field).
3. **Amount field:** a row `2.5rem` tall with a "$" prefix (`--text-3`), background `--field`, border `1px --line`, radius `0.5rem`, placeholder "Other amount", `inputMode="decimal"`. Focus border `--accent`.
4. **Hint** (`0.8125rem`, `--text-3`, margin `0.5rem 0 0.75rem`): "≈ 12.5000 shares at $176.80", where the price is live and flashing.
5. **Confirm:** a full-width primary button, "{Buy|Sell} $1,000.00" (the label includes the typed amount).
   - While sending: "Placing order…", disabled.
   - Disabled when the amount is 0 or invalid, when trading isn't allowed, or on a validation error.

### Validation

- **Buy:** amount > cash available. The field border and the hint turn `--loss`; the hint reads "You have {cash} cash available."
- **Sell:** amount > position value (with a 1-cent tolerance). The hint reads "You hold {n} shares, worth {value}." When the request is "All", send exactly the held quantity (don't recompute it from the rounded amount).
- Orders are amount-based: shares = amount ÷ live price, rounded to 4 decimals. The executed price is the live price at the moment of confirmation (server side).

### Confirmation state

The popover content is replaced by a centered column (gap `1rem`): the drawn success check, a message, and a secondary "Close" button.
- Messages: "Bought 5.6561 shares of NVDA for $1,000.00." / "Sold 12.5 shares of NVDA for $2,210.00."
- On success, refresh the position and cash. If a sale closes the position, Sell disappears and the position block switches to "You don’t own…".
- Keep the popover mounted long enough to show the confirmation, even though Sell disappears.

## States

| State | Behavior |
|---|---|
| Loading | List rows as quiet placeholders (`--panel` bars, no shimmer), the detail panel empty |
| Market closed | Status "Market closed…", all trade buttons disabled, prices static |
| WebSocket lost | Status "Reconnecting…", trade buttons and the popover confirm disabled, last prices stay visible. Resubscribe automatically. |
| No assets | List: "No stocks available yet." (`--text-3`) |
| Order fails | One line above the confirm button in `--loss` with the server's message; the input stays filled |

## Mobile (< 900px)

- A single column. The list fills the screen. Tapping a stock shows the detail **full-screen** in place of the list.
- The detail shows a back button at the top: a stroke chevron plus "All stocks" (`0.875rem`, `--text-2`, margin-bottom `1rem`).
- Side column under the chart, chart height `20rem`.
- Between 900 and 1180px the body grid becomes one column, and the side column becomes a two-column grid (price box | stats).

## Do not build

- A search box, sector filter or sorting.
- Sparklines in the list.
- Limit orders, a share-count stepper, a Buy/Sell switch inside the popover, or a modal or side sheet for orders. The popover is the only order UI.
- A Sell button for stocks the user doesn't hold.
- Any trade action while the status is not "Live price".

## Required data (backend)

- On Asset (or its metadata): **TradingView symbol** (for example `NASDAQ:AAPL`, entered by the admin, because yfinance exchange codes don't match), `currency` and `previousClose` (from `info.get("regularMarketPreviousClose")`), plus `longName`, `longBusinessSummary`, `sector`, `industry`, `marketCap`, `dividendYield`, `sharesOutstanding`.
- A WebSocket subscribe/unsubscribe for a list of tickers, plus a connection-state signal for the client.
- A market-open flag (or US market hours plus the holiday calendar) from StockService.
- The user's position for a ticker (quantity, average cost) and cash balance.
- An order endpoint accepting `{ ticker, side, amount | shares }` and returning the executed shares and price.
