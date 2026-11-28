# Deploying on Cloudflare with Pesapal payments

This guide hosts the whole app on **one Cloudflare Worker**: static frontend + payment API. Everything about Pesapal is configured through environment variables/secrets in Cloudflare — nothing is hardcoded.

Contents (already in the repo):
- `wrangler.toml` — Worker definition, static assets, KV binding
- `src/worker/index.js` — the Worker (serves the frontend + Pesapal API)
- `.dev.vars.example` — template for local Worker secrets
- Frontend checkout flow: `src/services/worker.ts` + Subscription page

## Prerequisites
- Node.js 18+, npm
- Cloudflare account (free plan is fine)
- Pesapal merchant account with API access (dashboard.pesapal.com)

## Step 1 — Build the frontend
```bash
npm install
npm run build        # → dist/index.html
```

## Step 2 — Get your Pesapal credentials
Pesapal dashboard → Settings → **API credentials** → copy `consumer_key` and `consumer_secret`.
Use **sandbox** credentials from your Pesapal test account while developing, live credentials only when verified.

## Step 3 — Install Wrangler and log in
```bash
npm install -g wrangler     # or use: npx wrangler <command>
npx wrangler login          # opens the browser for authorization
```

## Step 4 — Create the KV namespace (stores sessions + subscription records)
```bash
npx wrangler kv namespace create GE_KV
```
Copy the printed `id` into `wrangler.toml`, replacing `REPLACE_WITH_YOUR_KV_ID`.

## Step 5 — Add secrets (never commit these)
```bash
npx wrangler secret put PESAPAL_CONSUMER_KEY
npx wrangler secret put PESAPAL_CONSUMER_SECRET
```

## Step 6 — Deploy
```bash
npx wrangler deploy
```
You'll get a URL like `https://quantedge-ai.<your-account>.workers.dev`.

## Step 7 — Register the IPN (one time, so payments can unlock premium)
```bash
curl -X POST https://quantedge-ai.<your-account>.workers.dev/api/admin/register-ipn
```
It returns `{"ok": true, "ipn_id": "<GUID>"}`. Then either:
- set it as a secret: `npx wrangler secret put PESAPAL_IPN_ID` (then delete/disable `/api/admin/register-ipn` in `src/worker/index.js`), or
- leave it — the worker caches it in KV automatically (`ipn:id`).

The IPN URL that was registered is `<your-worker-url>/api/ipn/pesapal`. It returns the exact JSON Pesapal expects.

## Step 8 — Done. The flow works like this
1. Customer clicks **Choose Premium/Elite** on the Subscription page.
2. Frontend calls `POST /api/checkout/pesapal` → Worker creates the order → browser redirects to Pesapal's hosted checkout.
3. Customer pays on Pesapal's page.
4. Pesapal's **IPN** hits `/api/ipn/pesapal`; the worker calls `GetTransactionStatus`; if Completed → writes `sub:{email}` in KV (30-day premium), entitlements unlock automatically.
5. Pesapal redirects the browser to `/#/subscription?paid=1` and the app refreshes the plan status.

## Local development
```bash
cp .dev.vars.example .dev.vars     # fill in sandbox credentials
npm run build
npx wrangler dev                   # http://localhost:8787 (frontend + API together)
```

## Important capabilities & limitations (in plain English)
- The **demo auth is intentionally simple**: any valid email + 6+ char password creates a session in KV. Replace `/api/auth/login` and `/api/auth/register` in `src/worker/index.js` with proper hashed passwords or your own auth provider before real users rely on it. Until then, premium records should be treated as demo-grade.
- Premium **content (entries, SL, TP) is only unlocked when the worker confirms an active `sub:{email}`** — same contract as before.
- The **AI market data remains the built-in demo dataset** (clearly labelled in the UI). When you connect your AI backend later, deploy it and set the frontend build with `VITE_USE_MOCK_API=false` + `VITE_API_BASE_URL`, or have its API live on the same worker.
- To go **live**: switch `PESAPAL_ENVIRONMENT` to `live`, use production credentials, re-register the IPN against the live API (repeat Step 7).
- Prices are set via `[vars]` in `wrangler.toml` (`PRICE_PREMIUM`, `PRICE_ELITE`) and `CURRENCY` (KES, USD, UGX, TZS, RWF).
