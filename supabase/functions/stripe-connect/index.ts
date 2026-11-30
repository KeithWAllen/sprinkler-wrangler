// Sprinkler Wrangler: "Connect with Stripe" (Stripe Connect OAuth, like Zoho Invoice).
// The app's own Stripe account is the platform. Each company's admin taps Connect in Admin settings,
// signs in to Stripe and approves; customer payments then go straight to that company's Stripe account.
//
// POST {action:"start"}       (signed-in admin)  → { url } to send the admin to Stripe
// GET  ?code=…&state=…        (Stripe redirect)  → saves the account, returns to the app
// POST {action:"status"}      (signed-in admin)  → { connected, account_name, livemode, account }
// POST {action:"disconnect"}  (signed-in admin)  → removes the connection
//
// Secrets (Supabase → Edge Functions → Secrets):
//   STRIPE_SECRET_KEY  the PLATFORM account's secret key (sk_test_… in sandbox, sk_live_… live)
//   STRIPE_CLIENT_ID   the platform's Connect client ID (ca_…), from Stripe → Connect → Settings
//   SITE_URL           https://sprinkler-wrangler.vercel.app (optional)
// Deploy with "Verify JWT" OFF: Stripe's redirect back here has no Supabase login. The POST actions
// check the caller's login themselves.

const SITE = Deno.env.get("SITE_URL") ?? "https://sprinkler-wrangler.vercel.app";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SVC = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SK = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const CID = Deno.env.get("STRIPE_CLIENT_ID") ?? "";
const SELF = `${URL_}/functions/v1/stripe-connect`;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const back = (q: string) => new Response(null, { status: 302, headers: { Location: `${SITE}/#home=prices&stripe=${q}` } });
const db = (path: string, init: RequestInit = {}) =>
  fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SVC, Authorization: `Bearer ${SVC}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });

/** The signed-in caller, if they are an admin: { user_id, company_id } */
async function admin(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth) return null;
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: ANON, Authorization: auth } });
  if (!u.ok) return null;
  const user = await u.json();
  const r = await db(`profiles?id=eq.${user.id}&select=is_admin,company_id,role`);
  const p = (await r.json())?.[0];
  if (!p || !p.is_admin || p.role !== "tech" || !p.company_id) return null;
  return { user_id: user.id as string, company_id: p.company_id as string };
}

async function stripe(path: string, body?: URLSearchParams, base = "https://api.stripe.com") {
  const r = await fetch(`${base}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${SK}`, "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return { ok: r.ok, data: await r.json().catch(() => ({})) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    // ---- Stripe sends the admin back here after they approve (or cancel) ----
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams;
      const state = q.get("state") ?? "";
      if (q.get("error")) return back(q.get("error") === "access_denied" ? "cancelled" : "error");
      const sr = await db(`stripe_oauth_states?state=eq.${encodeURIComponent(state)}&select=*`);
      const st = (await sr.json())?.[0];
      await db(`stripe_oauth_states?state=eq.${encodeURIComponent(state)}`, { method: "DELETE" });
      if (!st || Date.now() - Date.parse(st.created_at) > 30 * 60 * 1000) return back("expired");
      const tok = await stripe("/oauth/token", new URLSearchParams({ grant_type: "authorization_code", code: q.get("code") ?? "" }), "https://connect.stripe.com");
      if (!tok.ok || !tok.data.stripe_user_id) return back("error");
      const acct = tok.data.stripe_user_id as string;
      const a = await stripe(`/v1/accounts/${acct}`);
      const name = a.data?.settings?.dashboard?.display_name || a.data?.business_profile?.name || a.data?.email || "";
      await db("stripe_connect?on_conflict=company_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({
          company_id: st.company_id, account_id: acct, account_name: name,
          livemode: !!tok.data.livemode, connected_by: st.user_id, connected_at: new Date().toISOString(),
        }),
      });
      return back("connected");
    }

    // ---- actions from Admin settings ----
    const me = await admin(req);
    if (!me) return json({ error: "Only an admin can manage the Stripe connection." }, 403);
    const { action } = await req.json().catch(() => ({}));

    if (action === "status") {
      const r = await db(`stripe_connect?company_id=eq.${me.company_id}&select=account_id,account_name,livemode,connected_at`);
      const c = (await r.json())?.[0];
      return json({
        ready: !!(SK && CID),
        platform_mode: SK.startsWith("sk_live") || SK.startsWith("rk_live") ? "live" : "sandbox",
        connected: !!c,
        account: c ? `…${String(c.account_id).slice(-6)}` : "",
        account_name: c?.account_name ?? "",
        livemode: !!c?.livemode,
        connected_at: c?.connected_at ?? null,
      });
    }

    if (action === "start") {
      if (!SK || !CID) return json({ error: "Stripe Connect isn't set up on the app yet (platform keys missing)." }, 400);
      const state = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
      await db("stripe_oauth_states", { method: "POST", body: JSON.stringify({ state, company_id: me.company_id, user_id: me.user_id }) });
      const u = new URL("https://connect.stripe.com/oauth/authorize");
      u.searchParams.set("response_type", "code");
      u.searchParams.set("client_id", CID);
      u.searchParams.set("scope", "read_write");
      u.searchParams.set("state", state);
      u.searchParams.set("redirect_uri", SELF);
      return json({ url: u.toString() });
    }

    if (action === "disconnect") {
      const r = await db(`stripe_connect?company_id=eq.${me.company_id}&select=account_id`);
      const c = (await r.json())?.[0];
      if (c) {
        await stripe("/oauth/deauthorize", new URLSearchParams({ client_id: CID, stripe_user_id: c.account_id }), "https://connect.stripe.com");
        await db(`stripe_connect?company_id=eq.${me.company_id}`, { method: "DELETE" });
      }
      return json({ ok: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
