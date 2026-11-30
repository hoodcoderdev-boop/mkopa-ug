-- Order OTP: after "Place order" the customer types a 4–5 digit code on /verify.
-- An admin approves or denies it (Telegram buttons, or the admin panel), and only
-- then does the customer see the "Order successful" page.

alter table public.orders
  add column if not exists verification_token uuid not null default gen_random_uuid(),
  add column if not exists otp_status text not null default 'pending'
    check (otp_status in ('pending', 'awaiting', 'approved', 'denied')),
  add column if not exists otp_code text,
  add column if not exists otp_submitted_at timestamptz,
  add column if not exists otp_resolved_at timestamptz;

create unique index if not exists orders_verification_token_idx
  on public.orders (verification_token);
create index if not exists orders_otp_status_idx
  on public.orders (otp_status, created_at desc);

-- place_order now also hands back the secret token used by /verify and the status
-- poll, so a sequential order number alone cannot drive someone else's order.
-- The return type changes text → jsonb, so the old function must be dropped.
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
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product      public.products;
  v_order        public.orders;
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
  returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'token', v_order.verification_token
  );
end;
$$;

-- Records the code the customer typed and parks the order for an admin decision.
-- One submission per order: a second call while awaiting/approved/denied is a no-op.
create or replace function public.submit_order_pin(p_token uuid, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  p_pin := btrim(coalesce(p_pin, ''));
  if p_pin !~ '^[0-9]{4,5}$' then
    raise exception 'invalid_pin' using errcode = 'P0001';
  end if;

  select * into v_order
  from public.orders
  where verification_token = p_token
  for update;

  if not found then
    raise exception 'order_not_found' using errcode = 'P0002';
  end if;

  if v_order.otp_status <> 'pending' then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'otp_status', v_order.otp_status,
      'otp_code', v_order.otp_code,
      'already_resolved', true
    );
  end if;

  update public.orders
    set otp_status = 'awaiting',
        otp_code = p_pin,
        otp_submitted_at = now()
    where id = v_order.id
    returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'otp_status', v_order.otp_status,
    'otp_code', v_order.otp_code,
    'customer_name', v_order.customer_name,
    'customer_phone', v_order.customer_phone,
    'product_name', v_order.product_name,
    'total_ugx', v_order.total_ugx,
    'payment_plan', v_order.payment_plan,
    'district', v_order.district,
    'already_resolved', false
  );
end;
$$;

-- Minimal status feed for the /verify page and its poller. The token is the secret.
create or replace function public.get_order_status(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  select * into v_order
  from public.orders
  where verification_token = p_token;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'otp_status', v_order.otp_status,
    'status', v_order.status
  );
end;
$$;

revoke all on function public.place_order(uuid, integer, text, text, text, text, text, text) from public;
revoke all on function public.submit_order_pin(uuid, text) from public;
revoke all on function public.get_order_status(uuid) from public;
grant execute on function public.place_order(uuid, integer, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.submit_order_pin(uuid, text) to anon, authenticated;
grant execute on function public.get_order_status(uuid) to anon, authenticated;