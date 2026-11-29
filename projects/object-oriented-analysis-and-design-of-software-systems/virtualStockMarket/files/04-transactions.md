# View: Transactions

Prerequisite: `00-design-system.md`. `05-dividends.md` mirrors this view, so build the timeline, summary panels and "Load earlier" as reusable pieces.

## Design rationale

- **Summary first, history second.** The top answers "how have my trades worked out?" with realized P/L per currency. Below is every trade, newest first.
- **Each trade reads as a sentence.** "Bought **NOVA**", then "12 shares at $182.36 each", and on the right the signed cash effect. No columns to decode.
- **A timeline, not a table.** Times and a thin vertical axis sit in the left margin, and day labels break up the history. The containers line up exactly with the summary above them.
- **Signed amounts show cash direction.** A buy is money out (−) and a sell is money in (+). They use neutral text color: green and red are reserved for P/L.

## Layout

- The page scrolls. Container: max-width `52rem`, centered, padding `7.5rem clamp(1rem, 4vw, 2rem) 7rem`.
- Nav active item: **Transactions**.
- Order: header → summary → timeline → "Load earlier".

## Header

- `h1` "Transactions" (`2.25rem`, 600, line-height 1.15, `-0.025em`, margin-bottom `0.375rem`).
- Sub: "Every buy and sell on your account, newest first." (`--text-2`, margin-bottom `2.5rem`).

## Summary: totals by currency

- Section heading: "Totals by currency" (`0.875rem`, 500, `--text-2`, margin-bottom `0.75rem`). The section has margin-bottom `3rem`.
- **Box:** background `--panel`, border `1px --line`, radius `--r-box`. A grid with **one column per currency** (USD, EUR, GBP, in that order, only those that appear); columns are separated by `1px --line` vertical hairlines.
- **Each currency column:** padding `1.25rem 1.5rem 1.375rem`, a flex column.
  1. Header row (flex, space-between, baseline, margin-bottom `1.25rem`): the currency code (600) and "{n} trades" (`0.8125rem`, `--text-3`).
  2. "Realized P/L" (`0.8125rem`, `--text-2`).
  3. Realized P/L value: `1.75rem`, 600, line-height 1.2, `-0.02em`, tabular, signed, in `--gain` or `--loss`, margin `0.125rem 0 1.25rem`.
  4. A definition list with a top hairline (padding-top `1rem`): a grid `1fr auto`, gap `0.375rem 1rem`, `0.875rem`, terms in `--text-3`, values right-aligned:
     - Spent on buys
     - Received from sells
- **Note** below the box (`0.8125rem`, `--text-3`, margin-top `0.75rem`): "Realized P/L counts only shares you’ve sold, measured against your average buy price."
- The figures are all-time and never summed across currencies. **Below 760px** the columns stack, with horizontal hairlines between them.

## Timeline

An ordered list (`<ol>`, `position: relative`, no list styling). The vertical axis is a `::before` pseudo-element: `1px` wide, `--line`, from `top: 0.5rem` to `bottom: 0.5rem`, at `left: calc(3.5rem + 0.75rem + 0.5rem − 0.5px)`, the center of the node column.

- **Day label item:** "Today" / "Yesterday" / "Thu, 26 Nov" (see `00`). Padding `1.5rem 0 0.75rem calc(3.5rem + 0.75rem + 1rem + 0.75rem)`, `0.8125rem`, 500, `--text-3`. The first label has no top padding.
- **Transaction item:** a grid `3.5rem | 1rem | minmax(0, 1fr)`, column-gap `0.75rem`, `align-items: center`, margin-bottom `0.5rem`:
  1. **Time** `HH:mm` (`0.8125rem`, `--text-3`, tabular, right-aligned).
  2. **Node:** an `0.5rem` square rotated 45°, background `--bg`, border `1px --text-3`, centered in the column, `z-index: 1` over the axis.
  3. **Container:** background `--panel`, border `1px --line`, radius `--r-box`, padding `0.875rem 1.25rem`. A flex row, space-between, gap `1.5rem`, centered vertically:
     - Left block:
       - Line 1 (`1rem`, line-height 1.4): the verb in `--text-2`, "Bought" or "Sold", then the **ticker** (600, `1.0625rem`, `0.01em`).
       - Line 2 (`0.875rem`, `--text-3`, tabular, margin-top `0.125rem`): "{shares} at {priceAt} each", for example "27 shares at €22.48 each".
     - Right block (flex column, right-aligned, does not shrink):
       - The signed total (`shares × priceAt`): **BUY → "−€606.96"**, **SELL → "+€606.96"**. `1.0625rem`, 600, line-height 1.4, `--text` (not green or red).
       - The currency code below it (`0.75rem`, `--text-3`).
- **≥ 1000px:** the timeline **hangs into the left margin**: `margin-left: calc(−1 × (3.5rem + 0.75rem + 1rem + 0.75rem))` (−6rem). The containers then align with the summary box edges, and the page reads centered.
- **≤ 640px:** columns `2.75rem | 1rem | 1fr` with column-gap `0.5rem`. Recompute the axis position (`2.75rem + 0.5rem + 0.5rem`) and the day-label indent to match. Container padding `0.75rem 1rem`, gap `1rem`.
- Transactions are not clickable. There is no detail view and no hover state.

## Pagination: "Load earlier"

- Page size **10**, newest first. Use **cursor pagination** on `(executedAt DESC, id DESC)`, where the cursor is the last item's `(executedAt, id)`. No total count is needed.
- Use the shared "Load earlier" button (`00`) with the label "Load earlier transactions". Appended items animate with the staggered `rise`. Day labels merge correctly across pages: an item from the same day as the last loaded item joins that day.
- End state (no next cursor): "That’s everything. Your first transaction was on {d MMM yyyy}." (centered, `0.875rem`, `--text-3`, margin-top `2rem`).

## States

| State | Behavior |
|---|---|
| Loading (first page) | Summary values as "—", 3 placeholder containers (`--panel`, no shimmer) |
| No transactions | Summary hidden. Timeline replaced by: "No transactions yet." + "Your trades will appear here after your first order." (`--text-3`) + a text link "Browse stocks in Discover" |
| Load-more fails | The button returns to its normal label with one line above it in `--loss`: "Couldn’t load more. Try again." |

## Do not build

- Filters (All / Buys / Sells), ticker search or sorting.
- Table rows, zebra striping, or Buy/Sell pills or badges.
- Green or red transaction amounts, or icons for Buy/Sell (the verb carries it).
- A per-ticker summary table, a "net cash flow" figure or summing across currencies.
- Unrealized P/L (it needs live prices; it belongs to Portfolio).
- An offset-based "Showing 20 of 143" counter.

## Required data (backend)

- `GET transactions?cursor=&limit=10` → `{ items: Transaction[], nextCursor | null }`. Each `Transaction` has `id, executedAt, operationType (BUY|SELL), asset.ticker, sharesAmount, currency, priceAt`.
- `GET transactions/summary` → per currency: `{ currency, trades, spentOnBuys, receivedFromSells, realizedPnl }`. Realized P/L uses the **average-cost** method per ticker, computed server-side in chronological order:
  - buy: `qty += s; cost += s × price`
  - sell: `avg = cost / qty; pnl += (price − avg) × s; cost −= avg × s; qty −= s`
- The date of the first transaction (for the end line), or derive it from the last page.
