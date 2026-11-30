-- The shop now sells TVs, phones, motorbikes, appliances and furniture.
-- The five demo solar products no longer belong to a category, so they are
-- removed here. Orders that referenced them keep their own copy of the product
-- name and price (orders.product_name / unit_price_ugx) and simply lose the link.
delete from public.products where category = 'solar';

alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('tv', 'phones', 'motorbike', 'appliances', 'furniture'));