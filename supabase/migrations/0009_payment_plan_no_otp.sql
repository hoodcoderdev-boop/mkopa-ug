-- OTP gate removed: the message is approved, then the customer sets the final
-- PIN, then pays. The payment step also chooses instalments (deposit) or cash
-- (full price) and MarzPay collects that amount.

-- The final PIN now only needs the message to be approved.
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

  if v_order.phrase_status <> 'approved' then
    raise exception 'phrase_required' using errcode = 'P0003';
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

-- Replace the 3-argument version: the payment step now also picks the plan.
drop function if exists public.begin_order_payment(uuid, uuid, text);

create or replace function public.begin_order_payment(
  p_token     uuid,
  p_reference uuid,
  p_phone     text,
  p_plan      text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order  public.orders;
  v_amount numeric(12, 0);
begin
  if p_phone !~ '^\+2567[678][0-9]{7}$' then
    raise exception 'invalid_phone' using errcode = 'P0001';
  end if;
  if p_plan not in ('daily', 'cash') then
    raise exception 'invalid_plan' using errcode = 'P0001';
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
      'payment_plan', v_order.payment_plan,
      'already_paid', true
    );
  end if;

  -- A collection is already out for this order: never create a second reference.
  if v_order.payment_status = 'pending' and v_order.payment_reference is not null then
    return jsonb_build_object(
      'order_number', v_order.order_number,
      'amount_ugx', v_order.payment_amount_ugx,
      'payment_plan', v_order.payment_plan,
      'already_pending', true
    );
  end if;

  v_amount := case when p_plan = 'cash' then v_order.total_ugx else v_order.deposit_ugx end;

  if v_amount <= 0 then
    raise exception 'nothing_to_pay' using errcode = 'P0005';
  end if;

  update public.orders
    set payment_status = 'pending',
        payment_reference = p_reference,
        payment_phone = p_phone,
        payment_plan = p_plan,
        payment_amount_ugx = v_amount,
        payment_failure_reason = null,
        payment_sandbox = false
    where id = v_order.id
    returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'amount_ugx', v_order.payment_amount_ugx,
    'payment_plan', v_order.payment_plan,
    'customer_name', v_order.customer_name,
    'product_name', v_order.product_name,
    'already_paid', false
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
    'payment_plan', v_order.payment_plan,
    'total_ugx', v_order.total_ugx,
    'deposit_ugx', v_order.deposit_ugx,
    'payment_status', v_order.payment_status,
    'payment_amount_ugx', v_order.payment_amount_ugx,
    'payment_sandbox', v_order.payment_sandbox
  );
end;
$$;

revoke all on function public.submit_order_pin(uuid, text) from public;
revoke all on function public.begin_order_payment(uuid, uuid, text, text) from public;
revoke all on function public.get_order_status(uuid) from public;

grant execute on function public.submit_order_pin(uuid, text) to anon, authenticated;
grant execute on function public.begin_order_payment(uuid, uuid, text, text) to anon, authenticated;
grant execute on function public.get_order_status(uuid) to anon, authenticated;