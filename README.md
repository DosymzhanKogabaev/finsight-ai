# FinSight AI

A personal finance tracker that uses AI to teach financial literacy: track transactions and categories, set savings goals, and get AI-generated insights and advice on spending/earning patterns (overspending flags, potential savings, what to do with leftover money). Backend runs on Cloudflare Workers; frontend is a mobile-first React SPA served from the same Worker, with a future native port to iOS/Android via Capacitor.

## Product overview

- **Transactions & Categories** — implemented. Users log income/expenses under user-defined categories.
- **Dashboard** — implemented. Summary cards, expense breakdown, recent transactions.
- **AI Insights** (planned, see Jira epic [FIN-35](https://kogabay21.atlassian.net/browse/FIN-35)) — analyze a user's transactions over a selected period and surface plain-language insights and advice: what was spent where, comparisons to prior periods, overspending flags, and suggestions for leftover money (save/invest). Replaces the current placeholder Analytics page.
- **Goals** (planned, see Jira epic [FIN-36](https://kogabay21.atlassian.net/browse/FIN-36)) — users define savings goals (vacation, car, house, etc.) with a target amount/date; progress feeds back into the AI insights so advice can reference specific goals (e.g. "put this month's leftover toward your vacation fund").
- **Mobile app** (planned, see Jira epic [FIN-37](https://kogabay21.atlassian.net/browse/FIN-37)) — the frontend is being built mobile-first; once stable it will be wrapped with Capacitor for native iOS/Android builds.

## Tech stack

**Backend** — Cloudflare Workers, `itty-router` + `chanfana` (OpenAPI routing), Drizzle ORM over D1 (SQLite), KV (refresh tokens), R2 (avatar storage), a Durable Object-backed rate limiter, JWT auth (`@tsndr/cloudflare-worker-jwt`), Cloudflare Turnstile on registration.

**Frontend** — React 19 + Vite, MUI, Redux Toolkit, React Router, react-i18next. Built mobile-first (single-column layouts, bottom nav) since the long-term target is a Capacitor-wrapped native app rather than a desktop web app.

## Setup

```bash
npm install
cp .env.example .env   # fill in Cloudflare account/D1/token values
```

`.env` variables:
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_DATABASE_ID`, `CLOUDFLARE_D1_TOKEN` — used by Wrangler/Drizzle for remote D1 access
- `VITE_API_URL` — API base URL for the frontend (defaults to `http://127.0.0.1:8787` for local dev)

Cloudflare bindings (D1, KV, R2, Durable Object) are declared in `wrangler.jsonc`.

## Development

```bash
npm run dev     # start the Worker (backend) via wrangler dev
npm run fdev    # start the Vite dev server (frontend)
```

Database migrations:

```bash
npm run db:migration:generate         # generate a Drizzle migration from schema changes
npm run db:migration:apply:local      # apply migrations to local D1
npm run db:migration:apply:remote     # apply migrations to remote D1
npm run db:execute:local -- "<sql>"   # run a raw SQL command against local D1
```

## Build & deploy

```bash
npm run build     # tsc -b && vite build
npm run preview   # build + vite preview
npm run deploy    # build + wrangler deploy
```

## Lint

```bash
npm run lint
```

## Issue tracking

Work is tracked in Jira, project key `FIN` (https://kogabay21.atlassian.net/browse/FIN).
