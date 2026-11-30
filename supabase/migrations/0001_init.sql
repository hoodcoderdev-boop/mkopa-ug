-- M-KOPA Uganda — initial schema.
-- Run this in the Supabase SQL editor (or with scripts/setup-db.mjs).
-- Safe to run more than once.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- profiles
-- One row per auth user. is_admin gates every write in the app.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  full_name  text,
  is_admin   boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------- products
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name            text not null,
  tagline         text,
  description     text,
  category        text not null default 'solar'
                  check (category in ('solar', 'phones', 'tv', 'appliances')),
  cash_price_ugx  numeric(12, 0) not null check (cash_price_ugx >= 0),
  deposit_ugx     numeric(12, 0) not null default 0 check (deposit_ugx >= 0),
  daily_price_ugx numeric(12, 0) check (daily_price_ugx >= 0),
  image_url       text,
  stock_quantity  integer not null default 0 check (stock_quantity >= 0),
  is_active       boolean not null default true,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists products_category_idx
  on public.products (category) where is_active;

-- ---------------------------------------------------------------- leads
-- The name + MTN number captured on the first visit.
create table if not exists public.leads (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null check (char_length(btrim(full_name)) between 2 and 120),
  phone      text not null unique check (phone ~ '^\+2567[678][0-9]{7}$'),
  network    text not null default 'MTN' check (network in ('MTN', 'Airtel')),
  source     text,
  status     text not null default 'new'
             check (status in ('new', 'contacted', 'qualified', 'converted', 'lost')),
  notes      text,
  visits     integer not null default 1 check (visits > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

-- ---------------------------------------------------------------- orders
create sequence if not exists public.order_number_seq;

create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text not null unique
                  default 'MK-UG-' || lpad(nextval('public.order_number_seq')::text, 5, '0'),
  lead_id         uuid references public.leads (id) on delete set null,
  product_id      uuid references public.products (id) on delete set null,
  product_name    text not null,
  unit_price_ugx  numeric(12, 0) not null check (unit_price_ugx >= 0),
  quantity        integer not null default 1 check (quantity > 0),
  total_ugx       numeric(12, 0) generated always as (unit_price_ugx * quantity) stored,
  payment_plan    text not null default 'daily' check (payment_plan in ('daily', 'cash')),
  customer_name   text not null,
  customer_phone  text not null check (customer_phone ~ '^\+2567[678][0-9]{7}$'),
  district        text,
  address         text,
  notes           text,
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'dispatched', 'completed', 'cancelled')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);
create index if not exists orders_product_idx on public.orders (product_id);
create index if not exists orders_lead_idx on public.orders (lead_id);

-- ---------------------------------------------------------------- updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists leads_touch_updated_at on public.leads;
create trigger leads_touch_updated_at
  before update on public.leads
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- new users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users created before this migration.
insert into public.profiles (id, email, full_name)
select u.id, u.email, coalesce(u.raw_user_meta_data ->> 'full_name', u.email)
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------- public write API
-- Visitors never touch the tables directly. These two functions are the only
-- thing `anon` may call, so validation lives in one place and no rows leak back.

create or replace function public.capture_lead(
  p_full_name text,
  p_phone     text,
  p_source    text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_phone !~ '^\+2567[678][0-9]{7}$' then
    raise exception 'invalid_phone' using errcode = 'P0001';
  end if;
  if char_length(btrim(coalesce(p_full_name, ''))) not between 2 and 120 then
    raise exception 'invalid_name' using errcode = 'P0001';
  end if;

  insert into public.leads (full_name, phone, source)
  values (btrim(p_full_name), p_phone, p_source)
  on conflict (phone) do update
    set full_name = excluded.full_name,
        visits    = public.leads.visits + 1,
        source    = coalesce(excluded.source, public.leads.source);
end;
$$;

-- Places an order and returns its reference, e.g. MK-UG-00042.
-- 0005 changes the return type to jsonb, so drop first to keep this file re-runnable.
drop function if exists public.place_order(uuid, integer, text, text, text, text, text, text);

create or replace function public.place_order(
  p_product_id     uuid,
  p_quantity       integer,
  p_payment_plan   text,
  p_customer_name  text,
  p_customer_phone text,
  p_district       text default null,
  p_address        text default null,
  p_notes          text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product      public.products;
  v_order_number text;
begin
  if p_customer_phone !~ '^\+2567[678][0-9]{7}$' then
    raise exception 'invalid_phone' using errcode = 'P0001';
  end if;
  if char_length(btrim(coalesce(p_customer_name, ''))) not between 2 and 120 then
    raise exception 'invalid_name' using errcode = 'P0001';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 20 then
    raise exception 'invalid_quantity' using errcode = 'P0001';
  end if;
  if p_payment_plan not in ('daily', 'cash') then
    raise exception 'invalid_plan' using errcode = 'P0001';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and is_active;

  if not found then
    raise exception 'product_unavailable' using errcode = 'P0002';
  end if;

  insert into public.orders (
    lead_id, product_id, product_name, unit_price_ugx, quantity, payment_plan,
    customer_name, customer_phone, district, address, notes
  )
  values (
    (select id from public.leads where phone = p_customer_phone),
    v_product.id, v_product.name, v_product.cash_price_ugx, p_quantity, p_payment_plan,
    btrim(p_customer_name), p_customer_phone, p_district, p_address, p_notes
  )
  returning order_number into v_order_number;

  return v_order_number;
end;
$$;

revoke all on function public.capture_lead(text, text, text) from public;
revoke all on function public.place_order(uuid, integer, text, text, text, text, text, text) from public;
grant execute on function public.capture_lead(text, text, text) to anon, authenticated;
grant execute on function public.place_order(uuid, integer, text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- row level security
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.leads    enable row level security;
alter table public.orders   enable row level security;

-- profiles: read your own row, admins read and write everything.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- products: the world may read active products, only admins may write.
drop policy if exists products_select_public on public.products;
create policy products_select_public on public.products
  for select to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists products_admin_write on public.products;
create policy products_admin_write on public.products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- leads: written only through capture_lead(); admins read and change everything.
drop policy if exists leads_insert_public on public.leads;
drop policy if exists leads_admin_all on public.leads;
create policy leads_admin_all on public.leads
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- orders: written only through place_order(); admins read and change everything.
drop policy if exists orders_insert_public on public.orders;
drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all on public.orders
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------- grants
-- anon may only read the catalogue and call the two functions above.
revoke all on public.products, public.leads, public.orders from anon;
grant select on public.products to anon;
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select, insert, update, delete on public.products, public.leads, public.orders to authenticated;
grant select, update on public.profiles to authenticated;
grant usage on sequence public.order_number_seq to authenticated;
