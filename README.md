# warm-ledger-4821 — Hearth household budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/local-deviant/warm-ledger-4821/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/local-deviant/warm-ledger-4821/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearth** is how the Rivera household keeps its money straight: every dollar given a job before the month starts, every bill tracked, every goal in sight. It runs entirely in the browser from its own static files — no network, no account, no framework — and the household's records live in localStorage only.

## What it does

- **Dashboard** — income, spending, money left and the savings rate at a glance; a donut of where November went; the budget at a glance; the latest spending; bills still to pay.
- **Budget** — 14 categories in four groups, each with a monthly target, real spending, money left and a progress bar. Targets are editable, and the "left to assign" meter shows when every dollar has a job (zero-based budgeting).
- **Transactions** — all 54 of November's transactions, with search and a category filter, plus an add form and remove. Adding one updates the budget, dashboard and reports at once.
- **Goals** — four savings goals (emergency fund, vacation, car, holiday gifts) with progress, add-money, and a form to start a new goal.
- **Bills** — nine recurring bills in due-date order, with paid toggles and a "still to pay" total.
- **Reports** — six months of income vs spending as a bar chart, the biggest costs, and plain-language insights (dining is over budget; groceries are under; savings rate 14%).

The figures are one realistic household month: $5,750 income, $5,120.19 spent by 25 November, $629.81 still unspent, $11,990 saved across four goals.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `app/` with any static HTTP server. The entrypoint the grader runs is `main.ts` (Node 22): it copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

## Layout

- `app/index.html` — shell, navigation, footer
- `app/style.css` — the whole look: cream paper, deep green, amber
- `app/data.js` — the household's November records (seed data)
- `app/store.js` — state, localStorage, totals and money helpers
- `app/charts.js` — canvas donut and bar charts, drawn by hand
- `app/views.js` — one renderer per page
- `app/app.js` — hash router and form/button wiring
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=local-deviant&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
