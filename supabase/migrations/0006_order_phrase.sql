-- Two-gate checkout: the customer first enters a phrase, the admin approves it in
-- Telegram, and only then does the OTP step open. OTP approval still finishes the
-- order. Existing orders start with phrase_status = 'pending'.

alter table public.orders
  add column if not exists phrase_status text not null default 'pending'
    check (phrase_status in ('pending', 'awaiting', 'approved', 'denied')),
  add column if not exists phrase_text text,
  add column if not exists phrase_submitted_at timestamptz,
  add column if not exists phrase_resolved_at timestamptz;

create index if not exists orders_phrase_status_idx
  on public.orders (phrase_status, created_at desc);

-- Step 1: record the phrase and park the order for the admin's first decision.
create or replace function public.submit_order_phrase(p_token uuid, p_phrase text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  p_phrase := btrim(coalesce(p_phrase, ''));
  if char_length(p_phrase) not between 3 and 1000 or p_phrase !~ '[A-Za-z]' then
    raise exception 'invalid_phrase' using errcode = 'P0001';
  end if;

  select * into v_order
  from public.orders
  where verification_token = p_token
  for update;

  if not found then
    raise exception 'order_not_found' using errcode = 'P0002';
  end if;

  if v_order.phrase_status <> 'pending' then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'phrase_status', v_order.phrase_status,
      'already_resolved', true
    );
  end if;

  update public.orders
    set phrase_status = 'awaiting',
        phrase_text = p_phrase,
        phrase_submitted_at = now()
    where id = v_order.id
    returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'phrase_status', v_order.phrase_status,
    'phrase', v_order.phrase_text,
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

-- Step 2: only accepted once the phrase is approved.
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

  if v_order.phrase_status <> 'approved' then
    raise exception 'phrase_required' using errcode = 'P0003';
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
    'status', v_order.status
  );
end;
$$;

revoke all on function public.submit_order_phrase(uuid, text) from public;
grant execute on function public.submit_order_phrase(uuid, text) to anon, authenticated;
grant execute on function public.submit_order_pin(uuid, text) to anon, authenticated;
grant execute on function public.get_order_status(uuid) to anon, authenticated;