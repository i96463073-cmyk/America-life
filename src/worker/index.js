/**
 * QuantEdge AI — Cloudflare Worker
 * Serves the built frontend (static assets) and exposes the payment API:
 *   POST /api/checkout/pesapal      create a Pesapal order, return redirect_url
 *   POST|GET /api/ipn/pesapal       server-to-server payment status notification
 *   GET  /api/subscription/status   current plan for the caller (Bearer token)
 *   POST /api/auth/login|register   demo auth backed by KV sessions
 *   GET  /api/config/ipn-id         one-time IPN registration helper (disabled after set)
 *
 * Secrets to add on Cloudflare (Settings -> Workers & Pages -> <worker> -> Variables -> Secrets):
 *   PESAPAL_CONSUMER_KEY    your Pesapal consumer key
 *   PESAPAL_CONSUMER_SECRET your Pesapal consumer secret
 *   PESAPAL_ENVIRONMENT     sandbox | live   (use sandbox until verified)
 * KV binding:  KV   (subscriptions, sessions, pending orders, ipn_id cache)
 * NOTE: demo auth is intentionally simple; before going live, replace it
 * with proper hashed passwords / your own auth backend.
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    try {
      if (path.startsWith('/api/')) return await api(request, env, path, url);
      // Static frontend (built with `npm run build`)
      if (env.ASSETS?.fetch) {
        const res = await env.ASSETS.fetch(request);
        // SPA fallback: unknown non-asset paths return the app shell
        if (res.status === 404) return env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
        return res;
      }
      return new Response('Frontend assets not bound. Set [assets] in wrangler.toml.', { status: 500 });
    } catch (e) {
      return json({ message: e instanceof Error ? e.message : 'Internal error' }, 500);
    }
  },
};

/* ============ Pesapal client ============ */
function baseUrl(env) {
  return String(env.PESAPAL_ENVIRONMENT || 'sandbox').toLowerCase() === 'live'
    ? 'https://pay.pesapal.com/v3/api'
    : 'https://cybqa.pesapal.com/pesapalv3/api';
}
async function ppToken(env) {
  const r = await fetch(`${baseUrl(env)}/Auth/RequestToken`, {
    method: 'POST',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ consumer_key: env.PESAPAL_CONSUMER_KEY, consumer_secret: env.PESAPAL_CONSUMER_SECRET }),
  });
  if (!r.ok) throw new Error('Pesapal authentication failed — check PESAPAL_CONSUMER_KEY/SECRET and environment.');
  const d = await r.json();
  if (!d.token) throw new Error(`Pesapal auth error: ${d?.error?.message || 'no token returned'}`);
  return d.token;
}
async function ppStatus(env, trackingId) {
  const token = await ppToken(env);
  const r = await fetch(`${baseUrl(env)}/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(trackingId)}`, {
    headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}` },
  });
  if (!r.ok) throw new Error('GetTransactionStatus failed');
  return r.json();
}

/* ============ API router ============ */
async function api(request, env, path, url) {
  const m = request.method;
  const body = m !== 'GET' && m !== 'HEAD' ? await request.json().catch(() => ({})) : {};

  /* ---------- DEMO AUTH (replace with real auth before production) ---------- */
  if (path === '/api/auth/login' || path === '/api/auth/register') {
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    if (!email.includes('@') || password.length < 6) return json({ message: 'Invalid email or password.' }, 401);
    const name = String(body.name || email.split('@')[0]).trim();
    const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    const user = { id: 'usr_' + email, name, email, avatarInitials: (name[0] || 'U').toUpperCase() + (name.split(' ')[1]?.[0] || '').toUpperCase() };
    await env.KV.put(`session:${token}`, JSON.stringify({ email, name, id: user.id }), { expirationTtl: 60 * 60 * 24 * 30 });
    return json({ token, user });
  }
  async function sessionOf(req) {
    const h = req.headers.get('authorization') || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : '';
    if (!token) return null;
    const raw = await env.KV.get(`session:${token}`);
    return raw ? JSON.parse(raw) : null;
  }

  /* ---------- Subscription status (read from KV — the source of truth) ---------- */
  if (path === '/api/subscription/status' && m === 'GET') {
    const s = await sessionOf(request);
    if (!s) return json({ message: 'Not authenticated', code: 'UNAUTHENTICATED' }, 401);
    const raw = await env.KV.get(`sub:${s.email}`);
    const sub = raw ? JSON.parse(raw) : null;
    const active = sub && sub.expiresAt && new Date(sub.expiresAt) > new Date();
    const tier = active ? sub.plan : 'free';
    const entitlements = !active ? [] : tier === 'elite'
      ? ['signals.full', 'analysis.full', 'signals.history.full', 'alerts.realtime', 'pairs.all']
      : ['signals.full', 'analysis.full', 'signals.history.full', 'alerts.realtime'];
    return json({
      tier,
      state: active ? 'active' : 'none',
      entitlements,
      currentPeriodEnd: active ? sub.expiresAt : null,
      cancelAtPeriodEnd: false,
      planName: active ? (tier === 'elite' ? 'Elite' : 'Premium') : 'Free',
    });
  }

  /* ---------- Create Pesapal checkout order ---------- */
  if (path === '/api/checkout/pesapal' && m === 'POST') {
    if (!env.PESAPAL_CONSUMER_KEY || !env.PESAPAL_CONSUMER_SECRET) {
      return json({ message: 'Pesapal is not configured. Add PESAPAL_CONSUMER_KEY / PESAPAL_CONSUMER_SECRET as Worker secrets.' }, 503);
    }
    const s = await sessionOf(request);
    if (!s) return json({ message: 'Sign in first.' }, 401);
    const plan = String(body.planId || '');
    const PRICES = { premium: Number(env.PRICE_PREMIUM || 1500), elite: Number(env.PRICE_ELITE || 3000) };
    if (!PRICES[plan]) return json({ message: 'Unknown plan.' }, 400);
    const ipnId = env.PESAPAL_IPN_ID || (await env.KV.get('ipn:id'));
    if (!ipnId) {
      return json({ message: 'IPN is not registered yet. Call POST /api/admin/register-ipn once (see README), or set PESAPAL_IPN_ID secret.', code: 'IPN_NOT_REGISTERED' }, 503);
    }
    const id = `QE-${plan}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4)}`;
    const callback = new URL('/api/pesapal/callback', url.origin).toString();
    const token = await ppToken(env);
    const payload = {
      id,
      currency: String(env.CURRENCY || 'KES'),
      amount: PRICES[plan],
      description: `${plan === 'elite' ? 'Elite' : 'Premium'} monthly membership — QuantEdge AI`,
      callback_url: callback,
      notification_id: ipnId,
      billing_address: {
        email_address: s.email,
        phone_number: String(body.phone || env.DEFAULT_PHONE || '0700000000'),
        first_name: (s.name || '').split(' ')[0] || 'Customer',
        last_name: (s.name || '').split(' ')[1] || '',
      },
    };
    const r = await fetch(`${baseUrl(env)}/Transactions/SubmitOrderRequest`, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error || !d.redirect_url) {
      return json({ message: d?.error?.message || 'Pesapal could not create the order.', details: d }, 502);
    }
    await env.KV.put(`order:${id}`, JSON.stringify({ plan, email: s.email, amount: payload.amount, trackingId: d.order_tracking_id, createdAt: Date.now() }), { expirationTtl: 60 * 60 * 24 * 7 });
    return json({ redirectUrl: d.redirect_url, orderTrackingId: d.order_tracking_id, merchantReference: id });
  }

  /* ---------- One-time IPN registration (run once, then disable) ---------- */
  if (path === '/api/admin/register-ipn' && m === 'POST') {
    if (!env.PESAPAL_CONSUMER_KEY || !env.PESAPAL_CONSUMER_SECRET) return json({ message: 'Missing Pesapal secrets' }, 503);
    const token = await ppToken(env);
    const url_ = new URL('/api/ipn/pesapal', url.origin).toString();
    const r = await fetch(`${baseUrl(env)}/URLSetup/RegisterIPN`, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ url: url_, ipn_notification_type: 'GET' }),
    });
    const d = await r.json().catch(() => ({}));
    if (d.ipn_id) { await env.KV.put('ipn:id', d.ipn_id); return json({ ok: true, ipn_id: d.ipn_id }); }
    return json({ message: 'IPN registration failed', details: d }, 502);
  }

  /* ---------- Pesapal IPN (server-to-server) ---------- */
  if (path === '/api/ipn/pesapal') {
    const q = m === 'GET' ? Object.fromEntries(url.searchParams) : body;
    const trackingId = q.OrderTrackingId || q.orderTrackingId || '';
    const merchantRef = q.OrderMerchantReference || q.orderMerchantReference || q.MerchantReference || '';
    const notifType = q.OrderNotificationType || q.orderNotificationType || 'IPNCHANGE';
    if (trackingId) {
      try {
        const st = await ppStatus(env, trackingId);
        const paid = String(st?.payment_status_description || '').toLowerCase() === 'completed';
        const orderRaw = await env.KV.get(`order:${merchantRef}`);
        const order = orderRaw ? JSON.parse(orderRaw) : null;
        if (paid && order) {
          const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
          await env.KV.put(`sub:${order.email}`, JSON.stringify({ plan: order.plan, expiresAt, activatedAt: new Date().toISOString(), trackingId }));
        }
      } catch (e) {
        return json({ orderNotificationType: notifType, orderTrackingId: trackingId, orderMerchantReference: merchantRef, status: 500 }, 200);
      }
    }
    return json({ orderNotificationType: notifType, orderTrackingId: trackingId, orderMerchantReference: merchantRef, status: 200 }, 200);
  }

  /* ---------- Browser redirect after payment ---------- */
  if (path === '/api/pesapal/callback') {
    return Response.redirect(new URL('/#/subscription?paid=1', url.origin).toString(), 302);
  }

  return json({ message: 'Not found' }, 404);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
