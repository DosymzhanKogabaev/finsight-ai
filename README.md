# FinSight AI

A personal finance tracker that uses AI to teach financial literacy. Users track transactions and categories, set savings goals, and get AI-generated insights and advice on their spending and income. A Financial Literacy Knowledge Base explains the basics, localized for Kazakhstan. The backend runs on Cloudflare Workers; the frontend is a mobile-first React SPA served from the same Worker. The app is available in English, Russian and Kazakh.

## Product overview

- **Transactions & Categories:** implemented. Users log income and expenses under their own categories; system category names are localized per app language.
- **Dashboard:** implemented. Summary cards, expense breakdown, recent transactions.
- **AI Insights:** implemented. The user picks a period and gets a plain-language summary, insights and advice: where the money went, how it compares to previous months, overspending flags, and what to do with leftover money, with references to the user's goals. Past analyses are saved and shown as history. See [How AI Insights work](#how-ai-insights-work).
- **Goals:** implemented. Savings goals (vacation, car, house, etc.) with a target amount and date. Progress is derived from transactions, users can contribute to a goal right from the transaction form, and active goals are passed to AI Insights.
- **Knowledge Base:** implemented. Financial literacy articles in three languages with a browse and reader UI; premium articles are gated to the Pro plan. Articles are drafted with Claude through a founder-only CLI, then reviewed and published (see [Knowledge Base scripts](#knowledge-base-scripts)).
- **Account:** implemented. Profile editing, avatar upload to R2, Settings, Subscription and Help pages, and an alternate design skin ("Aperture").
- **Subscription and billing:** not yet. Free and Pro plans exist in the data model and drive the AI quota and article gating; the "Upgrade to Pro" entry point is a stub until real billing lands.
- **Transactional email and scheduled jobs:** infrastructure only. An email service on Resend (with a welcome template) and a Cron Trigger runner that reports failed runs are in place; no email is sent from user flows yet, and no scheduled job is registered yet. Planned uses: scheduled AI insight digests and Pro quota renewal.
- **Mobile app:** planned. The frontend is built mobile-first so it can later be wrapped with Capacitor for native iOS and Android builds.

## How AI Insights work

1. **Aggregation** (`src-backend/apps/insights/api/services/aggregation.ts`). For the selected period the backend queries D1 in parallel for exact income and expense totals, a 6-month trend, up to 500 transactions with descriptions, and active goals with progress. Amounts are stored as integer minor units and converted only for the model input. `GET /api/insights/private/preview` returns this payload without calling the model, so the aggregation can be checked on its own.
2. **Generation** (`src-backend/apps/insights/api/services/insights.ts`). The payload goes to Claude Haiku 4.5 through the Anthropic SDK with a Zod schema for structured output (summary, insights, advice). The system prompt is cached, the answer is written in the user's app language, and category, transaction and goal names are kept as the user wrote them. A refusal or an empty result is returned as a clear error instead of a broken response.
3. **Quota.** Every call records the tokens used on the user. Free users get a one-time allowance of 15,000 tokens, Pro users 300,000; a request is rejected once the quota is spent, and the Analytics page shows current usage.
4. **History.** Each analysis is saved in `insight_analyses` and listed on the Analytics page.

## Tech stack

**Backend:** Cloudflare Workers, `itty-router` + `chanfana` (OpenAPI routing, Swagger UI at `/docs`), Drizzle ORM over D1 (SQLite), KV (refresh tokens), R2 (avatar storage), a Durable Object rate limiter (including a strict per-IP limit on registration), JWT auth (`@tsndr/cloudflare-worker-jwt`), Cloudflare Turnstile on registration, Anthropic SDK (Claude), Resend for email, Cron Triggers.

**Frontend:** React 19 + Vite, MUI, Redux Toolkit, React Router, react-i18next (en, ru, kk), Recharts. Built mobile-first (single-column layouts, bottom nav) since the long-term target is a Capacitor-wrapped native app.

## Setup

```bash
npm install                    # also points git at the versioned hooks in .githooks
cp .env.example .env           # Cloudflare account/D1 values for Wrangler and Drizzle
cp .dev.vars.example .dev.vars # Worker secrets for local dev
```

`.env` variables:
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_DATABASE_ID`, `CLOUDFLARE_D1_TOKEN`: used by Wrangler and Drizzle for remote D1 access
- `VITE_API_URL`: API base URL for the frontend (defaults to `http://127.0.0.1:8787` for local dev)

`.dev.vars` variables:
- `JWT_SECRET_TOKEN`: signs access tokens
- `TURNSTILE_SECRET_KEY`: verifies Turnstile on registration
- `ANTHROPIC_API_KEY`: AI Insights and article drafting
- `RESEND_API_KEY`: transactional email (also needs a verified domain and `EMAIL_FROM` in `wrangler.jsonc`)

Cloudflare bindings (D1, KV, R2, Durable Object, Cron Triggers) are declared in `wrangler.jsonc`.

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

## Knowledge Base scripts

```bash
npm run kb:draft -- --topic "Building a 3-month emergency fund" --category saving [--premium]
npm run kb:publish -- scripts/drafts/<slug> [--remote]   # publish a reviewed draft
npm run kb:backfill-translations [-- --remote]           # translate older English-only articles into ru and kk
npm run kb:typecheck                  # type-check the scripts
```

Drafts are written to `scripts/drafts/` (git-ignored), one file per language, so they can be reviewed and edited before publishing. The drafting prompt is localized to Kazakhstan, including its tax rules.

`npm run email:test` sends a test email through Resend.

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

Work is tracked in a private Jira project with the key `FIN`. A versioned commit-msg hook enforces a `FIN-###` ticket id in every commit message.
