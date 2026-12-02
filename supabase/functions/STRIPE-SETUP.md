# Turning on online payments (Stripe)

> **New (Nov 30 2026): Connect with Stripe.** Companies now connect their own Stripe account from
> **Admin settings → Invoices & payments → Connect with Stripe**, like Zoho Invoice. The one-time setup for
> that is in **"Stripe Connect setup"** at the bottom. The older steps below still explain the pieces.

Customers get a **Pay now** button on unpaid invoices in their account. They pay by card or bank transfer (ACH) through your existing Stripe account, and the payment lands on the invoice by itself.

You keep every secret key yourself. They go into Supabase and Stripe, never into the app or a chat.

Do the whole setup in **Stripe test mode** first. Switch to live mode when a test payment works end to end.

---

## 1. Run the database update
In Supabase, open **SQL Editor → New query**, paste all of `supabase/12-invoices-payments.sql`, and click **Run**.

## 2. Create the two functions
In Supabase, open **Edge Functions → Deploy a new function → Via editor**.

1. Name it `create-checkout`, paste all of `supabase/functions/create-checkout/index.ts`, and click **Deploy**.
2. Create a second function named `stripe-webhook` and paste `supabase/functions/stripe-webhook/index.ts`.
   - Open its **Settings** and turn **"Verify JWT with legacy secret" / "Enforce JWT verification" OFF**. Stripe can't sign in to Supabase, and the function checks Stripe's own signature instead.
   - Deploy.

## 3. Add your Stripe secret key to Supabase
1. In Stripe, open **Developers → API keys**.
2. Create a **restricted key** with the **Checkout Sessions: Write** permission. A restricted key is safer than the full secret key.
3. In Supabase, open **Edge Functions → Secrets** and add:
   - `STRIPE_SECRET_KEY` = the restricted key. It starts with `rk_test_` in test mode and `rk_live_` in live mode.
   - `SITE_URL` = `https://sprinkler-wrangler.vercel.app`

## 4. Tell Stripe where to send "paid" notices
1. In Stripe, open **Developers → Webhooks → Add endpoint**.
2. Set the endpoint URL to `https://jbqcjindvjmswdcuavme.supabase.co/functions/v1/stripe-webhook`.
3. Select these events:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
4. Save. Then copy the endpoint's **Signing secret** (starts with `whsec_`).
5. In Supabase **Edge Functions → Secrets**, add `STRIPE_WEBHOOK_SECRET` = that signing secret.

## 5. Payment methods
Checkout offers **card and US bank transfer (ACH) only**, whatever else is turned on in Stripe. If ACH isn't turned on in Stripe, it offers card only.

## 6. Switch it on in the app
In **Admin settings → Invoices & payments**, set **Online payments through Stripe** to **On**.

## 7. Test it
1. Make an invoice for a test customer and **Email invoice** or **Mark as sent**.
2. Sign in as that customer and tap **Pay now**.
3. Pay with Stripe's test card `4242 4242 4242 4242`, any future date and any CVC.
4. Within a minute or two, the invoice shows **Paid** for the customer. The team's app records the payment on the invoice ledger as "paid online".

## 8. Go live
Repeat steps 3 and 4 with your **live** Stripe keys, a new restricted key and a new webhook endpoint in live mode. Then replace both secrets in Supabase.

---

### Notes
- **Bank (ACH) payments** take a few business days to clear. The invoice updates when Stripe confirms them.
- **Fees** are Stripe's standard rates. For year-end, Stripe's processing fees and its 1099-K are under **Stripe → Reports**.
- **Refunds and disputes** are handled in the Stripe dashboard. Record a matching adjustment on the invoice.


---

## Stripe Connect setup (one time)

The app gets its **own** Stripe account (the "platform", like Zoho). Each company's Stripe account connects to it
with the **Connect with Stripe** button; customer payments go straight to the company's account.
A Stripe account can't connect to itself, so the platform must be a separate account from the business one.
Do all of this in **sandbox / test mode** first.

### A. Stripe (Bradley can do this)
1. **Make the platform account.** In Stripe, open the account menu (top left) → **New account** →
   name it **Sprinkler Wrangler App**. Work inside this new account for steps 2–4, in sandbox.
2. **Turn on Connect.** Left menu **Connect** → **Get started**. Then **Settings → Connect → Onboarding options → OAuth**:
   - turn on **OAuth for Standard accounts**
   - add the redirect URI `https://jbqcjindvjmswdcuavme.supabase.co/functions/v1/stripe-connect`
   - copy the **Test client ID** (starts with `ca_`).
3. **Platform secret key.** **Developers → API keys** → copy the **Secret key** (`sk_test_…`). Don't paste it in any chat.
4. **"Paid" notices from connected accounts.** **Developers → Webhooks → Add endpoint**
   - URL `https://jbqcjindvjmswdcuavme.supabase.co/functions/v1/stripe-webhook`
   - **Listen to: Events on Connected accounts**
   - events `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`, `account.application.deauthorized`
   - save, then copy its **Signing secret** (`whsec_…`).

### B. Supabase (Keith, or Bradley once invited to the project)
1. **SQL Editor → New query** → paste all of `supabase/19-stripe-connect.sql` → **Run**.
   You should see "Stripe Connect update complete".
2. **Edge Functions → Deploy a new function → Via editor**: name `stripe-connect`, paste
   `supabase/functions/stripe-connect/index.ts`, turn **Verify JWT OFF**, **Deploy**.
3. Open **create-checkout** and **stripe-webhook** → **Code** → paste the new versions from GitHub → **Deploy** each.
4. **Edge Functions → Secrets** (paste the values yourself, never in a chat):
   - `STRIPE_SECRET_KEY` = the platform's `sk_test_…` (replaces the old key)
   - `STRIPE_CLIENT_ID` = the `ca_…` client ID
   - `STRIPE_CONNECT_WEBHOOK_SECRET` = the `whsec_…` from step A4

### C. In the app (Bradley)
**Admin settings → Invoices & payments → Stripe → Connect with Stripe** → sign in to the **business**
Stripe account → approve. You land back in the app with "Stripe connected". Then make a test payment
(card `4242 4242 4242 4242`); the invoice turns **Paid** within a minute or two.

### Going live later
Repeat A2–A4 in the platform's **live** mode (live client ID, `sk_live_…`, live webhook secret), replace the three
secrets in Supabase, then in the app tap **Disconnect Stripe** and **Connect with Stripe** again with the live account.

## Bank / check / cash discount (Dec 2 2026)
The customer link now has **Pay by bank** (discounted, bank transfer only) and **Pay by card** (full price, card only).
After pulling the latest code, redeploy **create-checkout** and **stripe-webhook** in Supabase (Edge Functions → pick
the function → Code → paste from GitHub → Deploy). Bank transfer (ACH) must be turned on in Stripe for the bank button.
The discount % comes from Admin settings → Invoices & payments (default 3%).
