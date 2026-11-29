# View: Dividends

Prerequisites: `00-design-system.md` and `04-transactions.md`. This view **mirrors Transactions exactly**: same container, header style, summary box, timeline, node, container, pagination and end state. Reuse those components; only the content differs. Only the differences are listed below.

## Design rationale

- Consistency over novelty. Users learn one pattern (summary, then a timeline of containers, then "Load earlier") and read both money histories the same way.
- Dividends are always money in, so every amount is "+". The summary leads with what was received, not P/L.

## Layout and header

- Same container as Transactions: max-width `52rem`, padding `7.5rem clamp(1rem, 4vw, 2rem) 7rem`.
- Nav active item: **Dividends**.
- `h1` "Dividends". Sub: "Every dividend paid into your account, newest first."

## Summary: totals by currency

Same box and per-currency columns as Transactions, with these differences inside each column:

1. Header row: the currency code (600) and "{n} payouts" ("payout" when there is exactly 1).
2. "Total received" (`0.8125rem`, `--text-2`).
3. Total value: `1.75rem`, 600, tabular, **`--text` (not green)**, unsigned, for example "$78.90". Green is reserved for P/L.
4. **No definition list** under it. The column ends after the value (margin-bottom 0).

There is no note under the box. All figures are all-time.

## Timeline

Same structure and responsive rules as Transactions (axis, day labels, node, hanging margin at ≥ 1000px). The time column shows `paidAt` as `HH:mm`.

Container content:
- Line 1: "Dividend from" in `--text-2`, then the **ticker** (600, `1.0625rem`).
- Line 2 (`0.875rem`, `--text-3`, tabular): "{numberOfShares} shares at {per-share amount} per share". The per-share amount is `paidAmount ÷ numberOfShares`, formatted in the dividend's currency with **2–4 decimals**, for example "2.86 shares at $0.2622 per share".
- Right block: "+{paidAmount}" (`1.0625rem`, 600, `--text`) with the currency code below it (`0.75rem`, `--text-3`).

## Pagination

- Same cursor pagination on `(paidAt DESC, id DESC)`, page size 10.
- Button label: "Load earlier dividends".
- End line: "That’s everything. Your first dividend was paid on {d MMM yyyy}."

## States

| State | Behavior |
|---|---|
| Loading | As Transactions |
| No dividends | Summary hidden. Instead: "No dividends yet." (`--text-2`) and "They appear here when a stock you hold pays one." (`0.8125rem`, `--text-3`), inside a dashed `1px --line` box, radius `--r-box`, padding `3rem 1rem`, centered |
| Load-more fails | As Transactions |

## Do not build

- Grouping by month, or anything that departs from the Transactions layout.
- A portfolio picker or a portfolio column (one portfolio per user).
- Per-year totals, "top paying ticker" or yield calculations.
- Row click or detail views.
- Green amounts.

## Required data (backend)

- `GET dividends?cursor=&limit=10` → `{ items: Dividend[], nextCursor | null }`. Each `Dividend` has `id, paidAt, asset.ticker, numberOfShares, currency, paidAmount`. The `portfolio` field is not shown.
- `GET dividends/summary` → per currency: `{ currency, payouts, totalReceived }`.
