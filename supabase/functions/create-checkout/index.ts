// Sprinkler Wrangler: start a Stripe Checkout payment for one invoice.
// Called by the "Pay now" button in the customer portal (signed in) or on an invoice link (no login).
// The amount always comes from the database, never from the browser.
// - Portal: the invoice is read AS THE SIGNED-IN CUSTOMER, so the database's own rules decide.
// - Link:   the invoice is found only through the link's long random token (share_invoice()).
// Stripe Connect: the payment is created ON the company's connected Stripe account (Admin settings →
// Connect with Stripe), so the money goes straight to that company. STRIPE_SECRET_KEY is the app's
// platform key. If the company hasn't connected, the customer is told to use the invoice's contact details
// (set STRIPE_ALLOW_DIRECT=true to instead charge the platform account directly, the old setup).
// Bank / check / cash discount (Bradley, Dec 2 2026): POST { method: "bank" } charges the balance minus the company's
// discount % (settings 'pricing' → prices._cashDisc, default 3) by US bank transfer only; { method: "card" } charges the
// full balance by card only. No method = the old single button (card or bank, full balance).
// Secrets (Supabase → Edge Functions → Secrets): STRIPE_SECRET_KEY, SITE_URL (optional), STRIPE_ALLOW_DIRECT (optional)

const SITE = Deno.env.get("SITE_URL") ?? "https://sprinkler-wrangler.vercel.app";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const { job_id, token, method } = await req.json().catch(() => ({}));
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    let r: Response;
    if (token) {
      // Server-side key (built into every Supabase function); only used to call share_invoice().
      const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? anon;
      r = await fetch(`${url}/rest/v1/rpc/share_invoice`, {
        method: "POST",
        headers: { apikey: svc, Authorization: `Bearer ${svc}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_token: String(token) }),
      });
    } else {
      if (!job_id || !auth) return json({ error: "Missing invoice." }, 400);
      r = await fetch(
        `${url}/rest/v1/invoices?job_id=eq.${encodeURIComponent(job_id)}&select=job_id,no,kind,status,total,balance,customer_email,pay_online`,
        { headers: { apikey: anon, Authorization: auth } },
      );
    }
    const rows = await r.json();
    const inv = Array.isArray(rows) ? rows[0] : null;
    if (!inv) return json({ error: "Invoice not found." }, 404);
    if (inv.kind !== "invoice" || !inv.pay_online || !["sent", "partial", "pastdue"].includes(inv.status)) {
      return json({ error: "This invoice can't be paid online. Please use the contact details on the invoice." }, 400);
    }
    // Which company's Stripe account gets the money
    const svcKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sh = { apikey: svcKey, Authorization: `Bearer ${svcKey}` };
    const co = (await (await fetch(`${url}/rest/v1/invoices?job_id=eq.${encodeURIComponent(inv.job_id)}&select=company_id`, { headers: sh })).json())?.[0]?.company_id;
    const acct = co ? (await (await fetch(`${url}/rest/v1/stripe_connect?company_id=eq.${co}&select=account_id`, { headers: sh })).json())?.[0]?.account_id : null;
    if (!acct && Deno.env.get("STRIPE_ALLOW_DIRECT") !== "true") {
      return json({ error: "Online payment isn't set up for this company yet. Please use the contact details on the invoice." }, 400);
    }
    const full = Math.round(Number(inv.balance ?? inv.total) * 100);
    if (!(full >= 50)) return json({ error: "Nothing is due on this invoice." }, 400);
    let pct = 0;
    if (method === "bank") {
      const q = co ? `company_id=eq.${co}&` : "";
      const st = (await (await fetch(`${url}/rest/v1/settings?${q}key=eq.pricing&select=data`, { headers: sh })).json())?.[0]?.data ?? {};
      const v = (st.prices ?? st)._cashDisc;
      pct = v === undefined || v === null || v === "" ? 3 : Math.max(0, Math.min(10, Number(v) || 0));
    }
    const disc = Math.round(full * pct / 100);
    const cents = full - disc;

    const f = new URLSearchParams();
    f.set("mode", "payment");
    // Card and US bank transfer (ACH) only (Bradley): no Cash App, Affirm, Klarna, Amazon Pay or other
    // wallets, whatever is switched on in the Stripe account. If ACH isn't turned on there, it falls back to card only.
    f.set("line_items[0][quantity]", "1");
    f.set("line_items[0][price_data][currency]", "usd");
    f.set("line_items[0][price_data][unit_amount]", String(cents));
    f.set("line_items[0][price_data][product_data][name]", disc ? `Invoice ${inv.no} (bank payment, ${pct}% discount)` : `Invoice ${inv.no}`);
    if (disc) {
      f.set("metadata[disc_cents]", String(disc));
      f.set("metadata[disc_pct]", String(pct));
      f.set("payment_intent_data[metadata][disc_cents]", String(disc));
    }
    if (inv.customer_email) f.set("customer_email", inv.customer_email);
    f.set("metadata[job_id]", inv.job_id);
    f.set("metadata[invoice_no]", inv.no ?? "");
    f.set("payment_intent_data[metadata][job_id]", inv.job_id);
    f.set("payment_intent_data[description]", `Invoice ${inv.no}`);
    if (token) {
      f.set("success_url", `${SITE}/#s=${encodeURIComponent(token)}&paid=1`);
      f.set("cancel_url", `${SITE}/#s=${encodeURIComponent(token)}`);
    } else {
      f.set("success_url", `${SITE}/?paid=${encodeURIComponent(inv.job_id)}`);
      f.set("cancel_url", `${SITE}/`);
    }

    const create = (types: string[]) => {
      const g = new URLSearchParams(f);
      types.forEach((t, i) => g.set(`payment_method_types[${i}]`, t));
      return fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${Deno.env.get("STRIPE_SECRET_KEY")}`,
          "Content-Type": "application/x-www-form-urlencoded",
          ...(acct ? { "Stripe-Account": acct } : {}),
        },
        body: g,
      });
    };
    if (method === "bank" || method === "card") {
      const s1 = await create(method === "bank" ? ["us_bank_account"] : ["card"]);
      const j1 = await s1.json();
      if (!s1.ok) {
        return json({ error: method === "bank" && /us_bank_account|payment method type/i.test(j1?.error?.message ?? "")
          ? "Bank payment isn't available online yet. Please pay by card, or by check or cash for the discount."
          : j1?.error?.message ?? "Stripe error" }, 502);
      }
      return json({ url: j1.url });
    }
    let s = await create(["card", "us_bank_account"]);
    let sess = await s.json();
    if (!s.ok && /us_bank_account|payment method type/i.test(sess?.error?.message ?? "")) {
      s = await create(["card"]);
      sess = await s.json();
    }
    if (!s.ok) return json({ error: sess?.error?.message ?? "Stripe error" }, 502);
    return json({ url: sess.url });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
