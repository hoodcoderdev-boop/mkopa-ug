-- Third gate: after the OTP, the customer enters a final 4-digit PIN. The admin
-- approves or rejects it in Telegram, and only then is the order confirmed.
-- So the flow is: phrase → otp (4–5 digits) → pin (4 digits) → successful.

alter table public.orders
  add column if not exists pin_status text not null default 'pending'
    check (pin_status in ('pending', 'awaiting', 'approved', 'denied')),
  add column if not exists pin_code text,
  add column if not exists pin_submitted_at timestamptz,
  add column if not exists pin_resolved_at timestamptz;

create index if not exists orders_pin_status_idx
  on public.orders (pin_status, created_at desc);

-- Step 2: the OTP (4 or 5 digits), accepted once the message is approved.
create or replace function public.submit_order_otp(p_token uuid, p_otp text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  p_otp := btrim(coalesce(p_otp, ''));
  if p_otp !~ '^[0-9]{4,5}$' then
    raise exception 'invalid_otp' using errcode = 'P0001';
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
        otp_code = p_otp,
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

-- Step 3: the final 4-digit PIN, accepted once the OTP is approved.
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
  if p_pin !~ '^[0-9]{4}$' then
    raise exception 'invalid_pin' using errcode = 'P0001';
  end if;

  select * into v_order
  from public.orders
  where verification_token = p_token
  for update;

  if not found then
    raise exception 'order_not_found' using errcode = 'P0002';
  end if;

  if v_order.otp_status <> 'approved' then
    raise exception 'otp_required' using errcode = 'P0003';
  end if;

  if v_order.pin_status <> 'pending' then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'pin_status', v_order.pin_status,
      'pin_code', v_order.pin_code,
      'already_resolved', true
    );
  end if;

  update public.orders
    set pin_status = 'awaiting',
        pin_code = p_pin,
        pin_submitted_at = now()
    where id = v_order.id
    returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'pin_status', v_order.pin_status,
    'pin_code', v_order.pin_code,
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
    'pin_status', v_order.pin_status,
    'status', v_order.status
  );
end;
$$;

revoke all on function public.submit_order_otp(uuid, text) from public;
revoke all on function public.submit_order_pin(uuid, text) from public;
grant execute on function public.submit_order_otp(uuid, text) to anon, authenticated;
grant execute on function public.submit_order_pin(uuid, text) to anon, authenticated;
grant execute on function public.get_order_status(uuid) to anon, authenticated;