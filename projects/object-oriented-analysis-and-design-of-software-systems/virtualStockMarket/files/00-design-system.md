# VirtualStockMarket: design system and app shell

Read this file first. Every view brief (`01`–`05`) builds on the tokens, components and rules defined here. Implement this file before any view.

## Design rationale

- **Calm, dark, numbers-first.** The product is a consumer-style practice trading app. One deep navy surface (`#001834`) carries every authenticated view, so prices and P/L colors are the only things that "light up".
- **Hairlines, not decoration.** Structure comes from 1px borders, spacing and type weight. No shadows, no gradients, no glows.
- **Color has jobs.** Green and red mean gain or loss and nothing else. The steel-blue accent marks interaction (focus, active nav, links, the portfolio value line). The off-white button is the only filled control.
- **Live data is honest.** Every price that can be traded shows whether it is live, and trading is disabled whenever it is not.

## Tech conventions

- React + TypeScript. Styles in separate CSS files (plain CSS or CSS modules), not inline styles.
- Use **rem** for every size, spacing, radius and font size. The only pixel value allowed is the **1px** hairline border (and the 2px accent bars noted below).
- Define all tokens below as CSS custom properties on `:root`.
- Numbers always use `font-variant-numeric: tabular-nums`.
- Typographic apostrophes and quotes in UI copy (’ “ ”). The minus sign in signed amounts is U+2212 (−), not a hyphen.

## Tokens

### Color

| Token | Value | Use |
|---|---|---|
| `--bg` | `#001834` | App background, form panel, chart backgrounds |
| `--indigo` | `#03003c` | Auth story panel only. Do not use anywhere else |
| `--panel` | `#03213f` | Raised containers (transaction rows, summary boxes, popover base, hover rows) |
| `--panel-2` | `#072b4f` | Selected rows, active range button, popover surface, logo tile |
| `--field` | `#00112a` | Input backgrounds |
| `--field-focus` | `#001430` | Input background on focus |
| `--line` | `#173a5e` | All 1px hairlines and default borders |
| `--line-hover` | `#24496f` | Border on hover, secondary button border, dialog border |
| `--line-indigo` | `#1d1a5c` | Hairlines inside the indigo auth panel |
| `--text` | `#eeeef6` | Primary text and numbers |
| `--text-2` | `#a3a5bd` | Secondary text, labels |
| `--text-3` | `#7181a3` | Tertiary text, captions, timestamps, column headers |
| `--accent` | `#8eaeea` | Focus ring, input focus border, active nav underline, link underline, portfolio value line |
| `--gain` | `#5bd6a0` | Positive change and P/L, live status icon, success check |
| `--loss` | `#ff8a8f` | Negative change and P/L, validation errors |
| `--warn` | `#e6c36b` | Password strength "Fair", "Reconnecting…" status |
| `--btn` | `#e6e9f2` | Primary button fill |
| `--btn-hover` | `#ffffff` | Primary button hover |
| `--on-btn` | `#001834` | Primary button text |
| chart grid | `#0e2b4a` | Horizontal grid lines in charts |

Rules:
- Green and red are reserved for gain or loss. Do not use them for Buy or Sell, for statuses (except the small live icon) or for decoration.
- The accent never fills a large area. It appears only as lines, underlines, outlines and the value-chart line.

### Typography

- Family: **Hanken Grotesk** (Google Fonts, weights 400, 500, 600, 700). Fallback: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Base: `1rem`, line-height `1.5`, `-webkit-font-smoothing: antialiased`.
- Sentence case everywhere. No all-caps labels, no letter-spaced eyebrows.

| Role | Size | Weight | Letter spacing |
|---|---|---|---|
| Hero number (price, total value) | `2.25rem` | 600 | `-0.03em` |
| Page / panel heading (auth) | `2rem` | 600 | `-0.025em` |
| View title (`h1` on content pages) | `2.25rem` (Transactions, Dividends), `1.75rem` (Portfolio), `1.5rem` (Discover list) | 600 | `-0.025em` / `-0.02em` |
| Section heading | `1.5rem` / `1.125rem` / `1rem` | 600 | `-0.02em` |
| Body | `0.9375rem`–`1rem` | 400 | 0 |
| Labels, secondary | `0.8125rem`–`0.875rem` | 500 | 0 |
| Captions, timestamps | `0.75rem`–`0.8125rem` | 400–500 | 0 |
| Tickers | inherit | 600 | `0.01em` |

### Radius, spacing, motion

| Token | Value |
|---|---|
| `--r-box` | `0.75rem` (containers, charts, list rows in Transactions/Dividends) |
| `--r-ctl` | `0.625rem` (inputs, buttons, selectable list rows) |
| nav radius | `0.875rem` |
| small controls | `0.5rem` (logo tile, quick-pick buttons), `0.4375rem` (range buttons) |
| `--ease` | `cubic-bezier(0.65, 0, 0.35, 1)` for layout and position changes |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` for things entering |

Spacing rhythm: `0.25`, `0.5`, `0.75`, `1`, `1.25`, `1.5`, `2`, `2.5`, `3` rem.

Shared keyframes:
- `rise`: from `opacity: 0; transform: translateY(0.5rem)` to none. Used for headings, new list items and button-label swaps.
- `fade`: from `opacity: 0`. Used for overlays and a newly selected detail panel (0.35s).
- `pop`: from `opacity: 0; transform: translateY(0.75rem) scale(0.985)`. Used for popovers and dialogs (0.25–0.3s, `--ease-out`).
- `draw`: an SVG path with `pathLength="1"`, `stroke-dasharray: 1`, animating `stroke-dashoffset` from 1 to 0. Used for the success check.

Respect `prefers-reduced-motion: reduce` globally by collapsing all animation and transition durations to `0.01ms` and removing delays.

## Number formatting

- Currency: `Intl.NumberFormat("en-US", { style: "currency", currency })`. Always format in the item's own currency.
- Signed amounts: `+$1,234.56` / `−$1,234.56` (U+2212).
- Percent: two decimals, always signed: `+4.36%`.
- Shares: up to 4 decimals, no trailing zeros, with "share" (exactly 1) or "shares".
- Per-share dividend amounts: up to 4 decimals (`$0.2622`).
- Times: 24-hour `HH:mm` (`en-GB`). Day labels: "Today", "Yesterday", otherwise `Thu, 26 Nov` (add the year when it isn't the current year).

## App shell: floating navigation

All authenticated views share one floating menu.

- `position: fixed`, top `calc(env(safe-area-inset-top) + 1rem)`, horizontally centered (`left: 50%; transform: translateX(-50%)`).
- Width `min(62rem, 100% − 2rem)`, height `3.25rem`, padding `0 1.125rem`.
- Layout: CSS grid `1fr auto 1fr`. Brand on the left, items centered in the middle column, the right column empty (it keeps the items truly centered).
- Background `rgba(3, 33, 63, 0.82)` with `backdrop-filter: blur(14px)`, border `1px solid var(--line)`, radius `0.875rem`.
- Brand: a 20×20 stroke icon (an ascending zig-zag line, stroke `currentColor`, width 1.6, round caps) plus the wordmark **VirtualStockMarket** (`0.9375rem`, 700, `-0.01em`).
- Items, in order: **Portfolio, Discover, Orders, Transactions, Dividends**. Each is `2.25rem` tall, padding `0 0.875rem`, `0.9375rem`, weight 500, color `--text-2`, turning `--text` on hover.
- Active item: color `--text` plus a 2px `--accent` underline, inset `0.875rem` from each side, `0.1875rem` from the bottom. Set `aria-current="page"`.
- **No username, avatar or account link** in the menu.
- **Orders** has no designed view yet. Route it to a placeholder page with the shell and the title "Orders".
- Below `900px`: hide the wordmark (keep the icon), let the items scroll horizontally, and reduce item padding to `0 0.625rem` at `0.875rem`.
- Content pages add top padding (≈ `5.25rem`–`7.5rem`) so content starts below the menu.

Portfolio is the home route after login.

## Shared components

### Buttons

- Height `2.75rem` (`3rem` in auth and the "Load earlier" button), padding `0 1.25rem`, radius `--r-ctl`, `0.9375rem`, weight 600.
- **Primary:** background `--btn`, text `--on-btn`; hover `--btn-hover`. A background change only.
- **Secondary:** transparent, border `1px solid --line-hover`, text `--text`; hover border `--text-3` and background `--panel`.
- **Disabled:** opacity `0.38`, `cursor: not-allowed`, no hover change.
- No lift, glow, shadow or scale on hover.

### Text link

Weight 600, `--text`, underline `1px` in `--accent`, `text-underline-offset: 0.25em`. On hover the underline turns `--text`.

### Inputs

Height `3rem`, padding `0 0.875rem`, background `--field`, border `1px solid --line`, radius `--r-ctl`, `0.9375rem`. Hover border `--line-hover`. Focus: border `--accent`, background `--field-focus`, no outline or glow. Labels sit above the input (`0.8125rem`, 500, `--text-2`, gap `0.375rem`), turning `--text` while the field has focus. Field errors go below the input in `--loss` at `0.75rem`.

### Focus

`:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }` on every interactive element.

### Live price

- Renders a formatted price.
- When the value changes, the text briefly flashes: animate `color` **from** `--gain` (price up) or `--loss` (price down) back to its normal color over `1.1s ease`. Re-trigger it on each change, for example by keying the element on the value.

### Change

Shows the day's change against `previousClose`. Either as a percent (`+1.24%`) or as an amount with the percent (`+$2.21 (+0.50%)`). `0.8125rem`, 500, `--gain` or `--loss`.

### Price status (required wherever trading is possible)

One line, `0.8125rem`, with three states:

| State | Copy | Style |
|---|---|---|
| Live | "Live price" | `--text-3`, preceded by a 14px stroke "pulse" icon in `--gain` |
| WebSocket disconnected | "Reconnecting… Trading is paused until the price is live again." | `--warn` |
| US market closed | "Market closed. Trading reopens at 9:30 ET." | `--text-2` |

**Trading is allowed only when the market is open and the WebSocket is connected.** Otherwise, disable every Buy, Sell and confirm button, including inside an already-open order popover.

### Asset logo

A square tile: `2.25rem` (default), `1.75rem` (small, radius `0.4375rem`) or `3rem` (large, radius `0.625rem`). It shows the admin-uploaded `imageUrl` with `object-fit: contain`, on `--panel-2` with a `1px --line` border and default radius `0.5rem`. If the image is missing or fails to load, show the ticker's first letter in `--text-2`, weight 600.

### "Load earlier" button and list end states

- Full width, `3rem` tall, `1px --line` border, radius `--r-box`, `0.9375rem`, weight 500. Hover: border `--line-hover`, background `--panel`.
- While loading, the label becomes "Loading…" (swap the label with `rise`) and the button is disabled with `aria-busy`.
- When there is nothing more to load, replace the button with a centered end line (`0.875rem`, `--text-3`). Each view gives its own copy.
- New items appended by "Load earlier" animate in with `rise` (0.45s, `--ease-out`), staggered 35ms each (capped at 10 steps). Items already on screen never re-animate.

### Success check

A 32px stroke check in `--gain`, drawn with `draw` (0.6s). Used in order confirmations.

## Charts

### TradingView Advanced Chart widget (stock charts)

- Use the official embed (`tv.js` / Advanced Chart widget) with the asset's TradingView symbol (for example `NASDAQ:AAPL`).
- Config: `theme: "dark"`, `backgroundColor: "#001834"`, `gridColor: "#0e2b4a"`, `locale: "en"`, `hide_side_toolbar: true`, `allow_symbol_change: false`, `save_image: false`, default interval `D`, default range 6 months.
- Container: `1px --line` border, radius `--r-box`, `overflow: hidden`, height `clamp(22rem, 58vh, 40rem)` (`20rem` below 900px).
- Recreate the widget when the selected symbol changes. Show a quiet placeholder (the same box, empty) while it loads.
- The widget's data for US stocks is delayed, so it is context only. **The tradable price always comes from StockService over the WebSocket** and is shown next to the chart, never read from the widget.

### Lightweight Charts (portfolio value chart)

Use `lightweight-charts` v4 (it renders your own `PortfolioValuePoint` data; the TradingView widget cannot). The full configuration is in `03-portfolio.md`.

## Accessibility

- Selected list rows use `aria-current="true"`; the active nav item uses `aria-current="page"`.
- Toggle-style buttons (range buttons, quick picks, show/hide password) use `aria-pressed`.
- Popovers and dialogs use `role="dialog"` with a label, close on Escape, and return focus to the button that opened them.
- Text contrast: `--text-3` is the lowest-contrast text allowed and only for non-essential captions.

## Do not build (anywhere)

- Gradients (including in chart fills, which must be flat), box shadows, glows, or lift/scale hover effects.
- Pill-shaped badges, colored status pills, red-dot status tags, or circular ring icons.
- Filled/solid icons. Icons are 1.5px strokes with round caps.
- All-caps or letter-spaced labels.
- Zebra striping in tables or lists.
- Sparklines or any chart that needs stored price history. The system stores no historical prices.
- A username, avatar or account menu in the navigation.
- Social login, "remember me" or "forgot password" (not designed; leave them out).
- Light theme. The app is dark-only.
