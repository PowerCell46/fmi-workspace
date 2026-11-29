# View: Portfolio (home)

Prerequisites: `00-design-system.md`, and the detail panel and order popover from `02-discover.md` (reused, not re-implemented).

## Design rationale

- **The home view answers "how am I doing?"** At the top: total value, P/L for the chosen range, and the value over time against what was deposited. Below: what you hold and how each holding is doing.
- **One grid for both halves.** The summary column sits exactly above the holdings list, and the value chart sits above the stock detail. The page reads as two aligned columns instead of two stacked sections.
- **Deposits are drawn, not hidden.** The deposited amount is a dashed line under the value line. The gap between them is the gain or loss, readable without numbers.
- **Each holding shows money, not just percent.** "+$5,424.00 (+34.35%)" says how much a position matters relative to its size.

## Layout

- The page **scrolls normally** (unlike Discover).
- Container: max-width `92rem`, centered, padding `6.25rem clamp(1rem, 3vw, 2.5rem) 7rem`.
- Two sections share the same column template, **`23rem | minmax(0, 1fr)`**, with a `2rem` gap:
  1. **Top:** summary column | value chart card (`align-items: stretch`), margin-bottom `3.5rem`.
  2. **Bottom:** holdings list | stock detail panel (`align-items: start`).
- Nav active item: **Portfolio**.

## Summary column (top left)

- Title: "Portfolio" (`1.75rem`, 600, `-0.02em`, margin-bottom `1.25rem`).
- A definition list. Each row is a flex row (space-between, baseline-aligned) with padding `0.75rem 0`, a bottom hairline and `0.9375rem`; terms in `--text-3`, values weight 500 and right-aligned.

| Row | Value |
|---|---|
| **Total value** (lead row) | The term sits above the value, which is `2.25rem`, 600, `-0.03em`, line-height 1.1, with no top padding. Value = cash + Σ(shares × live price), updating live. |
| P/L, {range label} | Signed amount and percent, 600, gain/loss color: "+$1,927.67 (+1.54%)" |
| Deposited | The latest `depositedAmount` |
| Invested in stocks | Σ(shares × live price) |
| Cash available | Cash balance |

Range labels (lowercase in the term): today · past week · past month · past 3 months · all time.

### P/L for the selected range

```
first = first point in range, last = latest point
added = last.depositedAmount − first.depositedAmount
pl    = liveTotal − first.totalAmount − added
pct   = pl / (first.totalAmount + added) × 100
```

For **All**: `pl = liveTotal − last.depositedAmount`, `pct = pl / last.depositedAmount × 100`.

## Value chart card (top right)

- Card: background `--bg`, border `1px --line`, radius `--r-box`, padding `0.75rem 0.75rem 0.25rem`.
- **Bar above the chart** (flex, space-between, wraps, padding `0 0.25rem 0.75rem`):
  - **Legend** (`0.8125rem`, `--text-2`, gap `1.25rem`): an 18×6 line swatch in `--accent` (2px) for "Portfolio value", and a dashed `--text-3` swatch (1px, dash 3 3) for "Deposited".
  - **Range buttons:** **1D · 1W · 1M · 3M · All**, default **1M**. Each is `2rem` tall, padding `0 0.625rem`, radius `0.4375rem`, `0.8125rem`, 500, `--text-3` (turning `--text` on hover). Selected: background `--panel-2`, text `--text`, `aria-pressed`.
- **Chart:** `lightweight-charts` v4, height `20.625rem` (330px), `autoSize: true`.

```ts
createChart(el, {
  autoSize: true,
  layout: { background: { type: ColorType.Solid, color: "transparent" },
            textColor: "#7181a3", fontFamily: "Hanken Grotesk, system-ui, sans-serif", fontSize: 11 },
  grid: { vertLines: { visible: false }, horzLines: { color: "#0e2b4a" } },
  rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.08 } },
  timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false },
  crosshair: { mode: CrosshairMode.Magnet,
    vertLine: { color: "#24496f", width: 1, style: LineStyle.Solid, labelBackgroundColor: "#072b4f" },
    horzLine: { color: "#24496f", width: 1, style: LineStyle.Solid, labelBackgroundColor: "#072b4f" } },
  localization: { priceFormatter: (p) => "$" + Math.round(p).toLocaleString("en-US") },
  handleScroll: false, handleScale: false,
});
// Value: area series with a FLAT fill (top and bottom colors identical = no gradient)
addAreaSeries({ lineColor: "#8eaeea", topColor: "rgba(142,174,234,0.10)", bottomColor: "rgba(142,174,234,0.10)",
                lineWidth: 2, priceLineVisible: false, lastValueVisible: true });
// Deposited: dashed reference line
addLineSeries({ color: "#7181a3", lineWidth: 1, lineStyle: LineStyle.Dashed,
                priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
```

- **Data:** `PortfolioValuePoint`s (hourly) filtered to the range. 1D = 24h, 1W = 7d, 1M = 30d, 3M = 90d, All = everything. Convert `recordedAt` to UTC seconds. Call `fitContent()` after each `setData`.
- **Live last point:** the latest point's value is replaced by the live total and updated with `series.update()` on every price tick, so the line ends at the same number shown in the summary.
- All values are in the user's **base currency** (`totalAmount` is already converted).

## Holdings list (bottom left)

- `position: sticky; top: 5.75rem; max-height: calc(100svh − 6.75rem); overflow-y: auto`, with a thin scrollbar.
- Heading: "Holdings" (`1.125rem`, 600), followed by the count in `--text-3`.
- Sorted by **market value, descending**. The first holding is selected on load.
- **Row**, a `<button>`: a grid `1.75rem | 1fr | auto`, gap `0.75rem`, padding `0.625rem 0.75rem`, radius `--r-ctl`, `1px` transparent border.
  - Small logo tile.
  - Ticker (600, `0.9375rem`) above "{qty} shares" (`0.8125rem`, `--text-3`).
  - Right-aligned, stacked: the **market value** (`0.9375rem`) above the **P/L amount and percent**: "+$5,424.00 (+34.35%)" (`0.8125rem`, 500, gain/loss color, `white-space: nowrap`). P/L = `(live − avgCost) × shares`. Both values update live.
  - Hover: `--panel` background. Selected: `--panel` background with a `--line-hover` border and `aria-current="true"`.

## Stock detail (bottom right)

Render the **Discover detail panel** for the selected holding: the header, the TradingView chart, the price box (live price, change, status, position block, Buy and Sell, order popover) and the stats list. **Leave out the About section.** The header has no top padding here.

- Because every listed stock is held, both Buy and Sell are always present (subject to the trading rule).
- After an order: refresh the cash, the holding (quantity and average cost), the totals and the list.
- If a sale closes a position, remove it from the list and select the next holding (or show the empty state).
- Changing the selection re-mounts the panel with `fade` and closes any open popover.

## Empty state (new account)

A new account has cash only ($100,000), no holdings, and a few value points.
- The top section renders as normal: the summary (Total value $100,000.00, P/L +$0.00 (+0.00%), Invested $0.00) and a **flat** value line with the deposited line on top of it.
- The bottom section is replaced by a block (max-width `34rem`, padding `3rem 0`):
  - "You don’t own any stocks yet" (`1.5rem`, 600, `-0.02em`).
  - "Your $100,000.00 in virtual cash is ready to invest." (`--text-2`, margin-bottom `1.5rem`).
  - A primary button-styled link: "Browse stocks in Discover" → the Discover route.
- If there are fewer than 2 value points, still render the chart with what exists. Never show an error.

## States

| State | Behavior |
|---|---|
| Loading | The summary shows "—" placeholders; the chart card and list show quiet placeholders, no shimmer |
| Market closed / WebSocket lost | As in `00`/`02`: the status line in the detail panel, trading disabled; values stop updating but stay visible |
| Chart data fails to load | The card shows "Couldn’t load your history." (`--text-3`) with a "Try again" text link; the summary still works from live data |

## Responsive

- **≤ 1180px:** the top section becomes one column (summary above the chart). Inside the detail panel, the body grid becomes one column.
- **< 900px:** the bottom section becomes one column; the list loses its sticky behavior and max-height. Tapping a holding shows the detail **full-screen**, hiding the top section and the list, with the "All stocks" back button from `02` (relabel it "Holdings").

## Do not build

- Allocation percentages, allocation charts or donut charts.
- Gradient fills under the value line (the fill is flat, 10% accent).
- Chart scrolling or zooming (disabled), or a 1Y range button.
- A metric strip, a hover-scrub hero number or a collapsing sticky summary bar (alternative directions that were rejected).
- The About section in the detail panel.

## Required data (backend)

- **`PortfolioValuePoint` series** for the user: `recordedAt` (consider renaming to `valuedAt`), `totalAmount` and `depositedAmount` in the base currency, recorded **hourly**. `totalAmount` **includes uninvested cash**.
- **Cash balance** (live, after each order).
- **Holdings:** ticker, quantity, average cost (base currency).
- **Base currency** of the portfolio (for formatting) and the FX conversion used for `totalAmount`.
- Live prices for every held ticker over the WebSocket (subscribe on view open, unsubscribe on leave).
