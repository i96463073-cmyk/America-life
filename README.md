# QuantEdge AI: Customer Frontend

A customer-facing frontend for an AI trading signals platform. It ships with a built-in **demonstration data layer**, so you can deploy it today. Later you can connect your AI backend and subscription engine without rebuilding the UI.

> All signals, prices and performance figures in demo mode are **demonstration data**, and the UI labels them that way. Nothing is presented as verified live results.

---

## Tech stack

| Concern | Choice |
|---|---|
| Framework | React 19 + TypeScript + Vite 7 |
| Styling | Tailwind CSS v4 (custom dark navy / electric-blue theme with glassmorphism) |
| Routing | `react-router-dom` (HashRouter, so it works on any static host with no rewrite rules) |
| Icons | `lucide-react` |
| Charts | Custom SVG components (no heavy chart library) |

There are only two runtime dependencies beyond React: the router and the icon set.

---

## Installation

```bash
npm install
cp .env.example .env      # optional – defaults to demo mode
npm run dev               # http://localhost:5173
npm run build             # production build → dist/
npm run preview           # preview the production build
```

**Demo login:** in demo mode, any email plus a password of 6+ characters works. The login screen also has a "Fill demo credentials" button.
**Preview Free vs Premium:** go to **Settings → Demo access simulator**. This control only exists in mock mode.

---

## Environment variables (`.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Base URL of your AI backend, e.g. `https://api.yourdomain.com` |
| `VITE_USE_MOCK_API` | `true` = built-in demo data. `false` = call the real backend (the mock code is removed from the bundle) |
| `VITE_API_TIMEOUT_MS` | Request timeout (default 15000) |
| `VITE_APP_NAME` | Brand name |
| `VITE_SUPPORT_EMAIL` | Support email shown on the Support page |

The backend URL is read **only** in `src/config/env.ts`. Do not put secrets in `VITE_*` variables, because they ship to the browser.

---

## Project structure

```
src/
├── App.tsx                     # Routes, providers, auth guards
├── main.tsx
├── index.css                   # Theme tokens, glass/glow utilities, animations
├── config/env.ts               # ← single source of environment config
├── types/index.ts              # Domain types = API contract with backend
├── services/
│   ├── api/
│   │   ├── client.ts           # fetch wrapper, bearer token, errors, timeout
│   │   ├── endpoints.ts        # ← all backend routes in one place
│   │   └── index.ts            # Public API (authApi, signalsApi, analysisApi, …)
│   └── mock/                   # Demo backend (tree-shaken when VITE_USE_MOCK_API=false)
│       ├── handlers.ts         # Emulates endpoints + server-side entitlement checks
│       ├── marketData.ts
│       ├── signalsData.ts      # Separate preview vs unlocked builders
│       └── miscData.ts
├── context/
│   ├── AuthContext.tsx         # Session (integration-ready)
│   ├── AccessContext.tsx       # ← CENTRAL subscription / access-control layer + upgrade modal
│   └── ToastContext.tsx
├── hooks/
│   ├── useAsync.ts             # loading / error / reload / polling
│   └── useData.ts              # useSignals (entitlement-aware), useAnalysis, useMarketOverview
├── components/
│   ├── ui/                     # Button, Card, Badge, Field, Input, Modal, Tabs, states…
│   ├── charts/                 # Sparkline, AreaChart, CandleChart, SentimentGauge
│   ├── premium/Locked.tsx      # LockedValue, LockedTextBlock, LockedSection, UnlockCTA, PremiumBadge
│   ├── signals/SignalCards.tsx # AIIntelligenceCard (flagship), SignalCard, PriceLadder, SignalRow
│   ├── dashboard/Widgets.tsx   # Market grid, sentiment, performance, subscription status
│   └── layout/                 # AppLayout (sidebar, topbar, mobile bottom nav), Logo
└── pages/
    ├── LandingPage.tsx         # Public page with a live locked-signal teaser
    ├── auth/AuthPages.tsx      # Login, Register, Forgot password
    ├── DashboardPage.tsx       ├── SignalsPage.tsx      ├── SignalDetailPage.tsx
    ├── AnalysisPage.tsx        ├── MarketsPage.tsx      ├── HistoryPage.tsx
    ├── WatchlistPage.tsx       ├── NotificationsPage.tsx├── ProfilePage.tsx
    ├── SettingsPage.tsx        ├── SubscriptionPage.tsx ├── SupportPage.tsx
    └── NotFoundPage.tsx
```

---

## Locked content and security model

**Locked values are never delivered to unauthorised customers.** The protection does not come from CSS blur:

1. **Separate payload shapes.** `SignalPreview` (free) has **no** `entry`, `stopLoss`, `takeProfits`, `riskReward` or full-text fields. Only `SignalUnlocked` has them, and it comes only from `/api/signals/unlocked`.
2. **Placeholder rendering.** `LockedValue` and `LockedTextBlock` never receive the real value as a prop. They render decorative placeholder glyphs (e.g. `8.8888`) and skeleton lines that have no relation to the real data.
3. **Server-side truncation.** Partial texts (`trendPreview`, `explanationPreview`) are truncated by the server. The full text is never sent.
4. **Fail closed.** If the subscription status can't be verified, the user is treated as Free. If `/signals/unlocked` returns 401/403, the app falls back to `/signals/preview` and refreshes access.
5. **No mock code in production.** With `VITE_USE_MOCK_API=false`, the mock module (including demo level calculations) is tree-shaken out of the bundle.

`AccessContext.can()` only chooses **which endpoint to call and which UI to show**. It is **not** a security boundary. **Your backend must enforce entitlements on every premium endpoint.**

---

## Backend integration contract

All requests send `Authorization: Bearer <token>` and `credentials: 'include'`.

| Method | Endpoint | Returns | Notes |
|---|---|---|---|
| POST | `/api/auth/login` | `AuthSession` | `{ email, password }` |
| POST | `/api/auth/register` | `AuthSession` | `{ name, email, password }` |
| POST | `/api/auth/forgot-password` | `{ ok: true }` | |
| POST | `/api/auth/logout` | – | |
| GET | `/api/market-overview` | `MarketOverview` | polled every 3–5 s |
| GET | `/api/market/candles?pair=&tf=` | `Candle[]` | |
| GET | `/api/signals/preview` | `SignalPreview[]` | **strip all locked fields** |
| GET | `/api/signals/unlocked` | `SignalUnlocked[]` | **403 unless entitlement `signals.full`** |
| GET | `/api/signals` | `Signal[]` | optional combined route |
| GET | `/api/signals/history` | `HistoryRow[]` | `entry/exit` only with `signals.history.full` |
| GET | `/api/analysis?pair=` | `AnalysisPreview \| AnalysisFull` | server decides by token |
| GET | `/api/performance` | `PerformanceSummary` | set `verified: true` **only** for audited results |
| GET / PATCH | `/api/account` | `Account` | |
| GET | `/api/subscription/status` | `SubscriptionStatus` | **source of truth for entitlements** |
| GET | `/api/subscription/plans` | `Plan[]` | |
| GET | `/api/notifications` | `AppNotification[]` | |
| POST | `/api/notifications/read` | `AppNotification[]` | `{ ids: string[] \| 'all' }` |
| DELETE | `/api/notifications/:id` | `AppNotification[]` | |
| GET / PUT | `/api/watchlist` | `Pair[]` | `{ pairs }` |
| POST | `/api/support/tickets` | `{ id }` | |

Entitlement keys: `signals.full`, `analysis.full`, `signals.history.full`, `alerts.realtime`, `pairs.all`.
Exact TypeScript shapes are in `src/types/index.ts`.

### Connecting the subscription / payment engine
1. Implement `/api/subscription/status` from your billing provider's webhooks.
2. On the Subscription page, replace the "checkout not connected" modal in `SubscriptionPage.tsx` with a redirect to the hosted checkout URL your backend returns.
3. After payment, call `useAccess().refresh()`, or let it run on the next load. Premium content unlocks automatically.

---

## Deployment

**Cloudflare (frontend + Pesapal payments on one Worker):** see **CLOUDFLARE.md** — everything is configured via `wrangler.toml` + Worker secrets (`PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET`).

Static hosting anywhere:

The build output is a single static `dist/index.html`. HashRouter means no server rewrite rules are needed.

- **Netlify / Vercel / Cloudflare Pages:** build command `npm run build`, output directory `dist`. Set the `VITE_*` env vars in the dashboard.
- **Any static host / S3 + CloudFront / Nginx:** upload `dist/`.
- **Going live with the backend:** set `VITE_USE_MOCK_API=false` and `VITE_API_BASE_URL=https://api.yourdomain.com`, rebuild, and configure CORS on the backend for your frontend origin.

---

## Risk disclosure
Trading leveraged products carries a high level of risk. AI-generated signals are informational and not financial advice. Demonstration data is not indicative of real or future results.
