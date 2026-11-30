-- Step 4: collect the deposit with MarzPay mobile money. The admin approves the
-- three gates first; then the customer pays the deposit. Only a MarzPay
-- collection.completed webhook (or a sandbox-mode create) marks the order paid.

alter table public.orders
  add column if not exists deposit_ugx numeric(12, 0) not null default 0
    check (deposit_ugx >= 0),
  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'failed')),
  add column if not exists payment_sandbox boolean not null default false,
  add column if not exists payment_reference uuid,
  add column if not exists payment_transaction_uuid text,
  add column if not exists payment_provider_tx_id text,
  add column if not exists payment_provider text,
  add column if not exists payment_phone text,
  add column if not exists payment_amount_ugx numeric(12, 0),
  add column if not exists payment_failure_reason text,
  add column if not exists paid_at timestamptz;

create index if not exists orders_payment_reference_idx
  on public.orders (payment_reference)
  where payment_reference is not null;

create index if not exists orders_payment_status_idx
  on public.orders (payment_status, created_at desc);

-- Snapshot the deposit on existing orders so a later product edit cannot change
-- what the customer owes.
update public.orders o
  set deposit_ugx = coalesce(p.deposit_ugx, 0) * o.quantity
  from public.products p
  where o.product_id = p.id and o.deposit_ugx = 0;

-- place_order now records the deposit snapshot as well.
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
  v_product public.products;
  v_order   public.orders;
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
    deposit_ugx, customer_name, customer_phone, district, address, notes
  )
  values (
    (select id from public.leads where phone = p_customer_phone),
    v_product.id, v_product.name, v_product.cash_price_ugx, p_quantity, p_payment_plan,
    v_product.deposit_ugx * p_quantity,
    btrim(p_customer_name), p_customer_phone, p_district, p_address, p_notes
  )
  returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'token', v_order.verification_token
  );
end;
$$;

-- Reserve a payment reference for an order whose PIN gate is approved. The app
-- then calls MarzPay with this reference, so a retry gets a fresh UUID.
create or replace function public.begin_order_payment(
  p_token     uuid,
  p_reference uuid,
  p_phone     text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  if p_phone !~ '^\+2567[678][0-9]{7}$' then
    raise exception 'invalid_phone' using errcode = 'P0001';
  end if;

  select * into v_order
  from public.orders
  where verification_token = p_token
  for update;

  if not found then
    raise exception 'order_not_found' using errcode = 'P0002';
  end if;

  if v_order.pin_status <> 'approved' then
    raise exception 'pin_required' using errcode = 'P0003';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'order_cancelled' using errcode = 'P0004';
  end if;

  if v_order.payment_status = 'paid' then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'amount_ugx', v_order.payment_amount_ugx,
      'already_paid', true
    );
  end if;

  -- A collection is already out for this order: never create a second reference
  -- (MarzPay rejects reused references). Just wait for its callback.
  if v_order.payment_status = 'pending' and v_order.payment_reference is not null then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'amount_ugx', v_order.payment_amount_ugx,
      'already_pending', true
    );
  end if;

  update public.orders
    set payment_status = 'pending',
        payment_reference = p_reference,
        payment_phone = p_phone,
        payment_amount_ugx = v_order.deposit_ugx,
        payment_failure_reason = null,
        payment_sandbox = false
    where id = v_order.id
    returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'amount_ugx', v_order.payment_amount_ugx,
    'customer_name', v_order.customer_name,
    'product_name', v_order.product_name,
    'already_paid', false
  );
end;
$$;

-- Called only by trusted server code (service role): the MarzPay webhook, or
-- the action that records a sandbox result. Never granted to anon.
create or replace function public.settle_order_payment(
  p_reference         uuid,
  p_status            text,
  p_provider_tx_id    text default null,
  p_provider          text default null,
  p_sandbox           boolean default false,
  p_reason            text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  if p_status not in ('paid', 'failed') then
    raise exception 'invalid_status' using errcode = 'P0001';
  end if;

  select * into v_order
  from public.orders
  where payment_reference = p_reference
  for update;

  if not found then
    raise exception 'order_not_found' using errcode = 'P0002';
  end if;

  if v_order.payment_status = 'paid' then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'payment_status', v_order.payment_status,
      'changed', false
    );
  end if;

  if p_status = 'paid' then
    update public.orders
      set payment_status = 'paid',
          payment_sandbox = coalesce(p_sandbox, false),
          payment_provider_tx_id = p_provider_tx_id,
          payment_provider = p_provider,
          payment_failure_reason = null,
          paid_at = now()
      where id = v_order.id
      returning * into v_order;
  else
    update public.orders
      set payment_status = 'failed',
          payment_failure_reason = left(coalesce(p_reason, 'payment_failed'), 200)
      where id = v_order.id
      returning * into v_order;
  end if;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'payment_status', v_order.payment_status,
    'changed', true
  );
end;
$$;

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
    'phrase_status', v_order.phrase_status,
    'otp_status', v_order.otp_status,
    'pin_status', v_order.pin_status,
    'status', v_order.status,
    'deposit_ugx', v_order.deposit_ugx,
    'payment_status', v_order.payment_status,
    'payment_amount_ugx', v_order.payment_amount_ugx,
    'payment_sandbox', v_order.payment_sandbox
  );
end;
$$;

revoke all on function public.place_order(uuid, integer, text, text, text, text, text, text) from public;
revoke all on function public.begin_order_payment(uuid, uuid, text) from public;
revoke all on function public.settle_order_payment(uuid, text, text, text, boolean, text) from public;
revoke all on function public.get_order_status(uuid) from public;

grant execute on function public.place_order(uuid, integer, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.begin_order_payment(uuid, uuid, text) to anon, authenticated;
grant execute on function public.settle_order_payment(uuid, text, text, text, boolean, text) to service_role;
grant execute on function public.get_order_status(uuid) to anon, authenticated;