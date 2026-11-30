-- Sprinkler Wrangler: "Connect with Stripe" (Stripe Connect, like Zoho Invoice).
-- Each company connects its own Stripe account from Admin settings; customer payments go
-- straight to that company's Stripe. Run once in Supabase: SQL Editor → New query → paste → Run.

-- The connected Stripe account for each company. Only the stripe-connect function writes here.
create table if not exists public.stripe_connect (
  company_id   uuid primary key references public.companies (id) on delete cascade,
  account_id   text not null,
  account_name text,
  livemode     boolean not null default false,
  connected_at timestamptz not null default now(),
  connected_by uuid
);
alter table public.stripe_connect enable row level security;
drop policy if exists "admins see own" on public.stripe_connect;
create policy "admins see own" on public.stripe_connect for select
  using (company_id = (select public.my_company()) and public.is_admin());

-- One-time "state" codes that tie Stripe's redirect back to the admin who tapped Connect.
create table if not exists public.stripe_oauth_states (
  state      text primary key,
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id    uuid not null,
  created_at timestamptz not null default now()
);
alter table public.stripe_oauth_states enable row level security;
-- no policies: only the stripe-connect function (service role) reads or writes it

select 'Stripe Connect update complete' as result;
