-- Appliances are grouped for shoppers (gas cookers, washing machines, fridges,
-- freezers). Other categories leave it empty.
alter table public.products
  add column if not exists subcategory text;