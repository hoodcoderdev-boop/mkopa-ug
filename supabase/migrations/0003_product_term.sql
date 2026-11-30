-- Instalment length is now part of the product: some TVs run 12 months, the
-- bigger ones and the Galaxy phones run longer.
alter table public.products
  add column if not exists term_days integer not null default 365
  check (term_days between 1 and 3650);

update public.products set term_days = 730 where category = 'phones';
update public.products set term_days = 456 where category = 'tv' and cash_price_ugx >= 1000000;