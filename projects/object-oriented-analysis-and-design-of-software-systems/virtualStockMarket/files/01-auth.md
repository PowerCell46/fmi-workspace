# View: Sign in and Create account

Prerequisite: `00-design-system.md` (tokens, buttons, inputs, live price, focus, motion).

## Design rationale

- **One screen, two modes.** Sign in and Create account share one layout. Switching between them morphs the form in place (a field slides in, labels and the heading swap) instead of loading a new page, so it never feels like starting over.
- **The left panel sells, the right panel works.** A deep indigo story panel gives the product a face before login. The navy form panel is calm and centered.
- **Nothing assumes an account.** The sign-in story shows public market information, not "your portfolio". The register story explains what a new account gets.
- The rest of the app uses navy only. Indigo (`#03003c`) appears **only** on this screen.

## Layout

- Full viewport height (`min-height: 100svh`). A two-column grid: **56%** story panel (left) | **44%** form panel (right).
- **Story panel:** background `--indigo`, padding `2.5rem clamp(1.5rem, 5vw, 5rem)`, a vertical flex column.
  - The brand (icon + "VirtualStockMarket", as in the app shell) sits top-left.
  - The scene area fills the remaining height, with its content vertically centered (padding `3rem 0`) and a max-width of `34rem`.
- **Form panel:** background `--bg`. The form is **centered horizontally and vertically** in the panel: flex, `align-items: center; justify-content: center`, padding `2.5rem clamp(1.5rem, 4vw, 4rem)`. Form max-width `24rem`, width `100%`.
- **Below 860px:** a single column. The story panel comes first (top padding `1.75rem`, scene padding `2rem 0 0.5rem`), then the form panel (top padding `2.5rem`).

## Story panel scenes

There are two scenes, stacked in the same grid cell (`grid-area: 1 / 1`). Only the scene matching the current mode is visible and interactive; the other has `aria-hidden="true"` and `pointer-events: none`.

**Transition:** every direct child of a scene fades and rises.
- Leaving: `opacity 0.3s ease`, `transform 0.4s --ease-out` to `translateY(0.75rem)`, no delay.
- Entering: `opacity 0.5s ease`, `transform 0.7s --ease-out` to none, staggered `0.25s`, `0.33s`, `0.41s`, `0.49s` for children 1–4.

Text in the panel uses `--text`. Muted text uses `#aaa7dc` (eyebrow), `#8f8cc6` (names) and `#8a87c4` (step numbers). Hairlines use `--line-indigo`.

### Sign-in scene: "Market today"

1. Eyebrow: "Market today" (`0.875rem`, `#aaa7dc`, margin-bottom `1rem`).
2. Heading (`clamp(1.75rem, 3vw, 2.5rem)`, 600, line-height 1.2, `-0.025em`, margin-bottom `2.5rem`):
   - If the system tracks a benchmark asset (for example SPY), the heading reads: "The {benchmark name} is {signed % change} at {live price}." The change uses the Change color rule and the price uses the live-price flash.
   - Otherwise it reads: "Today’s biggest movers".
3. A movers list: the 4 assets with the largest absolute day change (from live prices and `previousClose`).
   - Each row is a grid `4.5rem | 1fr | 5rem`: ticker (600), company name (`0.8125rem`, `#8f8cc6`, ellipsis) and signed % change (right-aligned, gain/loss color).
   - Rows have padding `1rem 0`, a top border on the list and a bottom border on each row, all `1px --line-indigo`.
   - **No sparklines** (no price history is stored).
- This data is public. Load it without authentication, or leave the scene out if the backend can't serve it before login.

### Register scene: what a new account gets

1. Eyebrow: "Every new account starts with".
2. Counter: **$100,000** (`clamp(3rem, 6vw, 5rem)`, 600, line-height 1, `-0.04em`, margin-bottom `0.75rem`). Each time the scene becomes active, it counts up from 0 to 100,000 over **1.3s** with an ease-out-quart curve (`1 − (1 − k)^4`) via `requestAnimationFrame`. With reduced motion, show the final value immediately.
3. Sub line: "in virtual cash to trade real stocks at live prices. No card, no real money." (`#c9c7ec`, max-width `24rem`, margin-bottom `2.5rem`).
4. Steps, as an ordered list with a top hairline (`1px --line-indigo`, padding-top `1.5rem`, gap `0.875rem`, `0.9375rem`). Each step is the number in `#8a87c4` (tabular) followed by the text:
   - 1 Choose a username
   - 2 Build your watchlist
   - 3 Place your first order

## Form

### Heading

- Sign in: **"Welcome back"**, sub "Pick up where your portfolio left off."
- Create account: **"Open your practice account"**, sub "$100,000 in virtual cash, real market behavior, zero risk."
- `h1` `2rem`, 600, line-height 1.15, `-0.025em`, margin-bottom `0.5rem`. The sub is `--text-2`, max-width `26rem`. The block has margin-bottom `2rem`.
- On every mode switch the heading block re-mounts and plays `rise` (0.5s, `--ease-out`).

### Fields (top to bottom)

| Field | Sign in | Create account |
|---|---|---|
| Username | hidden (collapsed) | visible. Hint below: "Shown to other traders on leaderboards." |
| Email | label "Email or username", `type="text"`, autocomplete `username` | label "Email", `type="email"`, autocomplete `email` |
| Password | autocomplete `current-password` | autocomplete `new-password`, plus the strength meter |

- Inputs follow the shared input spec. Fields have a gap of `0.375rem` (label to input) and margin-bottom `1.125rem`. Hints are `0.75rem`, `--text-3`.
- **Collapse behavior** for the Username field and the strength meter: a wrapper with `display: grid; grid-template-rows: 0fr; opacity: 0` and an inner `min-height: 0; overflow: hidden`.
  - In register mode: `grid-template-rows: 1fr; opacity: 1`.
  - Transition: `grid-template-rows 0.55s --ease`, plus `opacity 0.4s ease 0.15s` when opening and `opacity 0.3s ease` when closing.
  - While collapsed, the username input gets `tabIndex={-1}` and the wrapper gets `aria-hidden`.
- **Password show/hide:** a text button inside the input on the right ("Show" / "Hide", `0.8125rem`, `--text-2`, turning `--text` on hover, height `2.25rem`, padding `0 0.625rem`, `aria-pressed`). The input gets `padding-right: 4.25rem`.

### Password strength meter (register only)

- Placed directly below the password field, with margin `0 0 1.25rem` and padding-top `0.125rem`. **Do not use a negative top margin**: the collapse wrapper clips it.
- 4 bars in a grid (gap `0.25rem`), each `2px` tall, default `--line`, transitioning `background-color 0.3s`. Next to them a label (`0.75rem`, `--text-3`, min-width `5.5rem`, right-aligned).
- Score, from 0 to 4: +1 for length ≥ 8, +1 for mixed case, +1 for a digit, +1 for a symbol. Any non-empty password scores at least 1.

| Score | Label | Fill color for the first *n* bars |
|---|---|---|
| empty | "8+ characters" | none |
| 1 | Weak | `--loss` |
| 2 | Fair | `--warn` |
| 3 | Good | `--gain` |
| 4 | Strong | `--gain` |

### Submit

- A full-width primary button, `3rem` tall, margin-top `0.5rem`.
- Labels: "Sign in" / "Create account". While submitting: "Signing in…" / "Creating account…", disabled with `cursor: progress`.
- The label swaps with `rise` (0.35s).

### Mode switch line

- Margin-top `1.5rem`, `0.875rem`, `--text-2`, followed by a text-link button:
  - Sign in mode: "New here? **Create an account**"
  - Create account mode: "Have an account? **Sign in**"
- Switching mode keeps whatever the user already typed in Email and Password.

### Errors (not visually designed; keep it minimal)

- Field-level errors go below the field in `--loss` (`0.75rem`), and the input border turns `--loss`.
- Server errors (wrong credentials, taken username) appear as one line above the submit button in `--loss` (`0.875rem`).

## Do not build

- A centered card on a background.
- Social login buttons, "Remember me" or "Forgot password".
- Allocation bars, sample portfolios, or anything implying the visitor already has an account.
- Sparklines in the movers list.
- The "Folio" placeholder name or a fictional index. The product name is **VirtualStockMarket**.
- Light-purple buttons. The primary button is off-white `--btn` with navy text.

## Required data

- **Sign-in scene:** live prices and `previousClose` for the movers, readable before login (or leave out the scene).
- **Register:** the starting cash amount (default $100,000) as configuration, not hard-coded copy.
