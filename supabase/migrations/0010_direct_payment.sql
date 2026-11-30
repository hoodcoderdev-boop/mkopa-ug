-- Direct payment: a product page creates the record and pays in one step, so the
-- phrase/OTP/PIN order flow is bypassed. The row is still an order for the admin.

create or replace function public.create_payment_order(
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
    deposit_ugx, customer_name, customer_phone, district, address, notes,
    phrase_status, pin_status, phrase_resolved_at, pin_resolved_at
  )
  values (
    (select id from public.leads where phone = p_customer_phone),
    v_product.id, v_product.name, v_product.cash_price_ugx, p_quantity, p_payment_plan,
    v_product.deposit_ugx * p_quantity,
    btrim(p_customer_name), p_customer_phone, p_district, p_address, p_notes,
    'approved', 'approved', now(), now()
  )
  returning * into v_order;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'token', v_order.verification_token,
    'deposit_ugx', v_order.deposit_ugx,
    'total_ugx', v_order.total_ugx,
    'product_name', v_order.product_name
  );
end;
$$;

revoke all on function public.create_payment_order(uuid, integer, text, text, text, text, text, text) from public;
grant execute on function public.create_payment_order(uuid, integer, text, text, text, text, text, text) to anon, authenticated;