-- M-KOPA Uganda — demo catalogue.
-- Safe to run more than once (upsert on slug).
-- NOTE: every price below is illustrative demo data, not a real M-KOPA quote.
-- cash_price_ugx is always deposit + (daily × term_days) so the shop, the order
-- form and the admin all agree on the same total.
-- sort_order is deliberately interleaved so the home page shows a mix of
-- categories instead of seven TVs in a row.
-- image_url points at the photos processed into public/products/.

-- Products that are part of an old demo catalogue and should disappear.
delete from public.products
where slug in (
  'hisense-32-digital-tv',
  'samsung-43-smart-tv',
  'hisense-55-uhd-tv',
  'samsung-galaxy-a05',
  'tecno-spark-20c',
  'itel-a70',
  'nokia-105',
  'samsung-galaxy-a15',
  -- placeholder electric bodas, replaced by the real petrol bikes below
  'm-kopa-boda-s1',
  'm-kopa-boda-s2-long-range',
  'm-kopa-boda-cargo',
  'm-kopa-boda-spare-battery'
);

insert into public.products
  (slug, name, tagline, description, category, subcategory,
   cash_price_ugx, deposit_ugx, daily_price_ugx, term_days,
   image_url, stock_quantity, sort_order, is_active)
values
  ('m-kopa-tv-32',
   'M-KOPA 32" TV',
   '32-inch HD smart TV',
   'A 32-inch HD smart TV with Wi-Fi, YouTube and free-to-air channels. Bring your national ID and a UGX 79,000 deposit, then pay UGX 1,400 every day for 12 months (365 days) and the TV is yours.',
   'tv', null, 590000, 79000, 1400, 365,
   '/products/m-kopa-tv-32.jpg', 40, 10, true),

  ('samsung-galaxy-s21',
   'Samsung Galaxy S21',
   '6.2" 120Hz AMOLED, 128GB, 5G',
   'Brand new and sealed. Bring your national ID and a UGX 75,000 deposit, then pay UGX 1,200 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 951000, 75000, 1200, 730,
   '/products/samsung-galaxy-s21.jpg', 35, 20, true),

  ('bajaj-boxer-150',
   'Bajaj Boxer 150',
   '150cc workhorse boda, built to last',
   'The Bajaj Boxer 150 HD — a 150cc 4-stroke bike that riders trust for passengers, market runs and deliveries. Bring your national ID and a UGX 450,000 deposit, then pay UGX 12,500 every day for 12 months (365 days) and the bike is yours. Serviced at every M-KOPA motorbike point.',
   'motorbike', 'Petrol', 5012500, 450000, 12500, 365,
   '/products/bajaj-boxer-150.jpg', 20, 30, true),

  ('sofa-3-seater',
   '3-Seater Fabric Sofa',
   'Hardwood frame, removable covers',
   'A three-seater sofa with a hardwood frame, high-density foam and removable, washable covers. Delivered assembled in Kampala, Wakiso and Mukono.',
   'furniture', null, 1349500, 145000, 3300, 365,
   '/products/sofa-3-seater.jpg', 40, 40, true),

  ('hisense-120l-fridge',
   'Hisense 120L Fridge',
   'A fridge for a home or a small shop',
   'A 120-litre single-door fridge with a low-power compressor that runs on the grid or an inverter. Keeps drinks, milk and produce cold.',
   'appliances', 'Fridges', 1084500, 99000, 2700, 365,
   '/products/hisense-120l-fridge.jpg', 35, 50, true),

  ('m-kopa-tv-43',
   'M-KOPA 43" TV',
   '43-inch full-HD smart TV',
   'A 43-inch full-HD smart TV with Wi-Fi and free-to-air channels. Bring your national ID and a UGX 110,000 deposit, then pay UGX 1,400 every day for 12 months (365 days) and the TV is yours.',
   'tv', null, 621000, 110000, 1400, 365,
   '/products/m-kopa-tv-43.jpg', 32, 60, true),

  ('samsung-galaxy-s21-plus',
   'Samsung Galaxy S21+',
   '6.7" 120Hz AMOLED, 256GB, 5G',
   'Brand new and sealed. Bring your national ID and a UGX 90,000 deposit, then pay UGX 1,500 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 1185000, 90000, 1500, 730,
   '/products/samsung-galaxy-s21-plus.jpg', 30, 70, true),

  ('tvs-hlx-150',
   'TVS HLX 150',
   '150cc 5-speed, comfortable all day',
   'The TVS HLX 150 — a 150cc 5-speed bike with a long seat and strong suspension for full days on the road. Bring your national ID and a UGX 500,000 deposit, then pay UGX 13,000 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 5245000, 500000, 13000, 365,
   '/products/tvs-hlx-150.jpg', 15, 80, true),

  ('dining-set-6-seater',
   '6-Seater Dining Set',
   'Solid wood table and six padded chairs',
   'A six-seater dining table in solid wood with six padded chairs. Delivery and assembly included in the price.',
   'furniture', null, 1718000, 185000, 4200, 365,
   '/products/dining-set-6-seater.jpg', 25, 90, true),

  

  ('samsung-galaxy-s21-ultra',
   'Samsung Galaxy S21 Ultra',
   '6.8" QHD+, 108MP camera, 256GB',
   'Brand new and sealed. Bring your national ID and a UGX 120,000 deposit, then pay UGX 1,800 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 1434000, 120000, 1800, 730,
   '/products/samsung-galaxy-s21-ultra.jpg', 22, 110, true),

  ('m-kopa-tv-50',
   'M-KOPA 50" TV',
   '50-inch 4K smart TV',
   'A 50-inch 4K smart TV with Wi-Fi, YouTube and Netflix. Bring your national ID and a UGX 158,000 deposit, then pay UGX 1,600 every day for 12 months (365 days) and the TV is yours.',
   'tv', null, 742000, 158000, 1600, 365,
   '/products/m-kopa-tv-50.jpg', 26, 120, true),

  ('honda-ace-125',
   'Honda ACE 125',
   '125cc, fuel-sipping and easy to ride',
   'The Honda ACE 125 — a light 125cc bike that sips fuel and is easy for new riders to handle. Bring your national ID and a UGX 550,000 deposit, then pay UGX 14,000 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 5660000, 550000, 14000, 365,
   '/products/honda-ace-125.jpg', 12, 130, true),

  ('bajaj-boxer-100',
   'Bajaj Boxer 100',
   '100cc boda — cheap to buy, cheap to run',
   'The Bajaj Boxer 100 is the lightest way into boda work: a 100cc 4-stroke engine, strong steel frame and parts you can find in every town. Bring your national ID and a UGX 195,000 deposit, then pay UGX 10,000 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 3845000, 195000, 10000, 365,
   '/products/bajaj-boxer-100.jpg', 25, 132, true),

  ('bajaj-discover-125',
   'Bajaj Discover 125',
   '125cc commuter with a smooth 5-speed',
   'The Bajaj Discover 125 pairs a 125cc 4-stroke engine with a 5-speed gearbox and long-travel suspension, so passengers and market loads stay comfortable. Bring your national ID and a UGX 195,000 deposit, then pay UGX 11,500 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 4392500, 195000, 11500, 365,
   '/products/bajaj-discover-125.jpg', 20, 134, true),

  ('honda-cb-125',
   'Honda CB 125F',
   '125cc, 4-stroke, built for daily miles',
   'The Honda CB 125F is the workhorse of the Honda commuter range: a 125cc fuel-injected 4-stroke, a 14-litre tank and low running costs. Bring your national ID and a UGX 195,000 deposit, then pay UGX 13,700 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 5195000, 195000, 13700, 365,
   '/products/honda-cb-125.jpg', 15, 136, true),

  ('honda-shine-125',
   'Honda Shine 125',
   '125cc with a comfortable long seat',
   'The Honda Shine 125 is Honda\'s best-selling commuter — a 125cc engine, a long padded seat and suspension tuned for bad roads. Bring your national ID and a UGX 195,000 deposit, then pay UGX 14,000 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 5305000, 195000, 14000, 365,
   '/products/honda-shine-125.jpg', 18, 138, true),

  ('honda-shine-100',
   'Honda Shine 100',
   '100cc, light and easy on fuel',
   'The Honda Shine 100 keeps the Shine frame in a lighter 100cc package — the cheapest way to run a Honda boda. Bring your national ID and a UGX 195,000 deposit, then pay UGX 10,400 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 3991000, 195000, 10400, 365,
   '/products/honda-shine-100.jpg', 22, 140, true),

  ('honda-livo-110',
   'Honda Livo 110',
   '110cc commuter, 5-speed',
   'The Honda Livo 110 is a 110cc 4-stroke commuter with a 5-speed gearbox and drum brakes — simple, light and cheap to keep on the road. Bring your national ID and a UGX 195,000 deposit, then pay UGX 10,850 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 4155250, 195000, 10850, 365,
   '/products/honda-livo-110.jpg', 20, 142, true),

  ('honda-unicorn-160',
   'Honda Unicorn 160',
   '160cc — more power for passengers and loads',
   'The Honda Unicorn 160 adds a 160cc engine and a 5-speed gearbox for riders who carry a passenger or goods all day. Bring your national ID and a UGX 195,000 deposit, then pay UGX 14,800 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Petrol', 5597000, 195000, 14800, 365,
   '/products/honda-unicorn-160.jpg', 12, 144, true),

  ('roam-air-electric',
   'Roam Air Electric',
   'Electric boda, charges at home or at a Roam hub',
   'The Roam Air is a purpose-built electric boda: no petrol, no engine oil, and a removable battery you charge at home or swap at a Roam hub. Cheaper per kilometre than any petrol bike on this page. Bring your national ID and a UGX 195,000 deposit, then pay UGX 16,450 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Electric', 6199250, 195000, 16450, 365,
   '/products/roam-air-electric.jpg', 8, 146, true),

  ('ampersand-e-moto',
   'Ampersand E-Moto',
   'Electric boda with battery-swap stations',
   'The Ampersand e-moto is built for Kampala boda work: a swappable battery pack, a top speed that keeps up with traffic and swap stations across the city so you never wait to charge. Bring your national ID and a UGX 195,000 deposit, then pay UGX 15,650 every day for 12 months (365 days) and the bike is yours.',
   'motorbike', 'Electric', 5907250, 195000, 15650, 365,
   '/products/ampersand-e-moto.jpg', 10, 148, true),

  ('double-bed-orthopaedic',
   'Double Bed + Orthopaedic Mattress',
   '5x6 frame with a firm foam mattress',
   'A 5x6 double bed frame in solid wood with a high-density orthopaedic foam mattress. Assembled on delivery.',
   'furniture', null, 1183500, 125000, 2900, 365,
   '/products/double-bed-orthopaedic.jpg', 30, 140, true),

  ('samsung-galaxy-s22',
   'Samsung Galaxy S22',
   '6.1" 120Hz AMOLED, 128GB, 5G',
   'Brand new and sealed. Bring your national ID and a UGX 90,000 deposit, then pay UGX 1,500 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 1185000, 90000, 1500, 730,
   '/products/samsung-galaxy-s22.jpg', 28, 150, true),

  ('m-kopa-solar-freezer',
   'M-KOPA Solar Freezer 100L',
   'Off-grid freezing for fish, meat and drinks',
   'A 100-litre DC chest freezer designed to run directly from a solar panel or an inverter. Popular with fish traders and small restaurants that work away from the grid.',
   'appliances', 'Freezer', 2767500, 249000, 6900, 365,
   '/products/m-kopa-solar-freezer.jpg', 18, 160, true),

  ('hisense-260l-fridge',
   'Hisense 260L Double-Door Fridge',
   'Two doors, a big freezer up top',
   'A 260-litre double-door fridge with a separate top freezer and adjustable shelves. Runs on the grid or an inverter and holds enough for a whole family or a small shop.',
   'appliances', 'Fridges', 1297000, 129000, 3200, 365,
   '/products/hisense-260l-fridge.jpg', 24, 170, true),

  ('wardrobe-3-door',
   '3-Door Wardrobe',
   'Mirror, hanging rail and three drawers',
   'A three-door wardrobe with a full-length mirror, hanging rail and three drawers. Delivered flat-packed and assembled by our team.',
   'furniture', null, 901000, 98000, 2200, 365,
   '/products/wardrobe-3-door.jpg', 26, 180, true),

  ('samsung-galaxy-s22-ultra',
   'Samsung Galaxy S22 Ultra',
   '6.8" QHD+, S Pen, 256GB',
   'Brand new and sealed. Bring your national ID and a UGX 150,000 deposit, then pay UGX 2,250 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 1792500, 150000, 2250, 730,
   '/products/samsung-galaxy-s22-ultra.jpg', 18, 190, true),

  ('m-kopa-gas-cooker',
   'M-KOPA 2-Burner Gas Cooker',
   'Cook fast, skip the charcoal',
   'A two-burner tabletop gas cooker with a hose and regulator. Boils, fries and simmers without charcoal smoke or soot on your pots.',
   'appliances', 'Electric Gas Cooker', 487000, 49000, 1200, 365,
   '/products/m-kopa-gas-cooker.jpg', 60, 200, true),

  

  ('m-kopa-tv-55',
   'M-KOPA 55" TV',
   '55-inch 4K smart TV',
   'A 55-inch 4K smart TV for the sitting room. Bring your national ID and a UGX 173,000 deposit, then pay UGX 2,000 every day for 15 months (456 days) and the TV is yours.',
   'tv', null, 1085000, 173000, 2000, 456,
   '/products/m-kopa-tv-55.jpg', 20, 220, true),

  ('m-kopa-washing-machine',
   'M-KOPA Front-Load Washing Machine',
   '7kg drum, saves water and time',
   'A 7kg front-load washing machine with 15 programmes and a fast spin. Saves a full wash day and uses less water than hand washing.',
   'appliances', 'Washing Machine', 1536000, 149000, 3800, 365,
   '/products/m-kopa-washing-machine.jpg', 20, 230, true),

  ('samsung-galaxy-s23',
   'Samsung Galaxy S23',
   '6.1" 120Hz AMOLED, 128GB, 5G',
   'Brand new and sealed. Bring your national ID and a UGX 120,000 deposit, then pay UGX 1,950 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 1543500, 120000, 1950, 730,
   '/products/samsung-galaxy-s23.jpg', 24, 240, true),

  ('samsung-galaxy-s23-ultra',
   'Samsung Galaxy S23 Ultra',
   '6.8" QHD+, 200MP camera, 256GB',
   'Brand new and sealed. Bring your national ID and a UGX 180,000 deposit, then pay UGX 2,700 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 2151000, 180000, 2700, 730,
   '/products/samsung-galaxy-s23-ultra.jpg', 16, 250, true),

  ('samsung-galaxy-s24',
   'Samsung Galaxy S24',
   '6.2" 120Hz, Galaxy AI, 128GB',
   'Brand new and sealed. Bring your national ID and a UGX 150,000 deposit, then pay UGX 2,400 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 1902000, 150000, 2400, 730,
   '/products/samsung-galaxy-s24.jpg', 20, 260, true),

  ('samsung-galaxy-s24-ultra',
   'Samsung Galaxy S24 Ultra',
   '6.8" QHD+, 200MP, S Pen, 256GB',
   'Brand new and sealed. Bring your national ID and a UGX 210,000 deposit, then pay UGX 3,150 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 2509500, 210000, 3150, 730,
   '/products/samsung-galaxy-s24-ultra.jpg', 14, 270, true),

  ('m-kopa-tv-65',
   'M-KOPA 65" TV',
   '65-inch 4K smart TV',
   'A 65-inch 4K smart TV with HDR and built-in apps. Bring your national ID and a UGX 205,000 deposit, then pay UGX 2,400 every day for 15 months (456 days) and the TV is yours.',
   'tv', null, 1299400, 205000, 2400, 456,
   '/products/m-kopa-tv-65.jpg', 14, 280, true),

  ('samsung-galaxy-s25',
   'Samsung Galaxy S25',
   '6.2" 120Hz, Galaxy AI, 256GB',
   'Brand new and sealed. Bring your national ID and a UGX 180,000 deposit, then pay UGX 2,850 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 2260500, 180000, 2850, 730,
   '/products/samsung-galaxy-s25.jpg', 12, 290, true),

  ('samsung-galaxy-s25-ultra',
   'Samsung Galaxy S25 Ultra',
   '6.9" QHD+, 200MP, S Pen, 256GB',
   'Brand new and sealed. Bring your national ID and a UGX 240,000 deposit, then pay UGX 3,600 every day for 730 days (24 months) and the phone is yours. 12-month warranty, delivered by an M-KOPA agent.',
   'phones', null, 2868000, 240000, 3600, 730,
   '/products/samsung-galaxy-s25-ultra.jpg', 10, 300, true),

  ('m-kopa-tv-75',
   'M-KOPA 75" TV',
   '75-inch 4K smart TV',
   'A 75-inch 4K smart TV with HDR — a cinema for the family room. Bring your national ID and a UGX 236,000 deposit, then pay UGX 2,700 every day for 15 months (456 days) and the TV is yours.',
   'tv', null, 1467200, 236000, 2700, 456,
   '/products/m-kopa-tv-75.jpg', 10, 310, true),

  ('m-kopa-tv-85',
   'M-KOPA 85" TV',
   '85-inch 4K smart TV',
   'The big one: an 85-inch 4K smart TV with HDR. Bring your national ID and a UGX 284,000 deposit, then pay UGX 3,300 every day for 15 months (456 days) and the TV is yours.',
   'tv', null, 1788800, 284000, 3300, 456,
   '/products/m-kopa-tv-85.jpg', 6, 320, true)
on conflict (slug) do update set
  name            = excluded.name,
  tagline         = excluded.tagline,
  description     = excluded.description,
  category        = excluded.category,
  subcategory     = excluded.subcategory,
  cash_price_ugx  = excluded.cash_price_ugx,
  deposit_ugx     = excluded.deposit_ugx,
  daily_price_ugx = excluded.daily_price_ugx,
  term_days       = excluded.term_days,
  image_url       = excluded.image_url,
  stock_quantity  = excluded.stock_quantity,
  sort_order      = excluded.sort_order,
  is_active       = excluded.is_active;

-- Jumia Uganda appliances and phones (live Jumia UGX prices, rounded into the
-- deposit + daily model; cash_price is always deposit + daily × term).
insert into public.products
  (slug, name, tagline, description, category, subcategory,
   cash_price_ugx, deposit_ugx, daily_price_ugx, term_days,
   image_url, stock_quantity, sort_order, is_active)
values
  ('roch-120l-fridge', 'Roch 120L Single-Door Fridge', '120 litres, low-power compressor', 'A 120-litre single-door fridge from Roch with a low-power compressor that runs on grid power or a small inverter. The shelf layout fits bottles, milk, produce and leftovers for a family or a small shop. 2-year warranty, delivered by an M-KOPA agent.', 'appliances', 'Fridges', 333000, 41000, 800, 365, '/products/roch-120l-fridge.jpg', 18, 51, true),
  ('adh-140l-fridge', 'ADH 140L Double-Door Fridge', 'Top freezer, defrost, 3-year warranty', 'A 140-litre double-door fridge with a separate top freezer, adjustable shelves and a defrost setting that keeps the cold stable during load shedding. Fits a family''s weekly shopping. 3-year warranty, delivered by an M-KOPA agent.', 'appliances', 'Fridges', 580000, 69000, 1400, 365, '/products/adh-140l-fridge.jpg', 14, 52, true),
  ('adh-130l-chest-freezer', 'ADH 130L Chest Freezer', 'Chest freezer with lockable lid', 'A 130-litre chest freezer for homes, shops and restaurants. Holds a week of meat, fish or drinks and keeps its temperature for hours when the power goes off. A lockable lid and a 3-year warranty.', 'appliances', 'Freezer', 518250, 62000, 1250, 365, '/products/adh-130l-chest-freezer.jpg', 12, 161, true),
  ('adh-200l-chest-freezer', 'ADH 200L Chest Freezer', '200 litres, sliding door', 'A 200-litre chest freezer with a fast-freeze setting, a storage basket and a lockable lid. Built for a busy shop or a large household that buys stock in bulk. 3-year warranty, delivered and set up by an M-KOPA agent.', 'appliances', 'Freezer', 787500, 94000, 1900, 365, '/products/adh-200l-chest-freezer.jpg', 10, 162, true),
  ('hisense-260l-chest-freezer', 'Hisense 260L Chest Freezer', '260 litres, fast freeze, 3-year warranty', 'A 260-litre Hisense chest freezer with fast-freeze and a thick insulated body that holds the cold through power cuts. A dependable choice for a butchery, restaurant or drinks business. 3-year warranty.', 'appliances', 'Freezer', 934250, 113000, 2250, 365, '/products/hisense-260l-chest-freezer.jpg', 9, 163, true),
  ('spj-12kg-washing-machine', 'SPJ 12kg Twin-Tub Washing Machine', '12kg wash, separate spin dryer', 'A 12-kilogram twin-tub washing machine with a separate spin dryer, so a full family load is washed, rinsed and spun in one sitting. Simple dial controls and a low-water wash cycle. 5-year warranty on the motor.', 'appliances', 'Washing Machine', 831000, 101000, 2000, 365, '/products/spj-12kg-washing-machine.jpg', 11, 231, true),
  ('spj-8kg-front-load-washer', 'SPJ 8kg Front-Load Washing Machine', '8kg front load, fully automatic', 'A fully automatic 8-kilogram front-load washing machine with preset programmes for cotton, delicates and quick washes. Load it, choose a programme and it washes, rinses and spins on its own. 5-year warranty.', 'appliances', 'Washing Machine', 1181250, 141000, 2850, 365, '/products/spj-8kg-front-load-washer.jpg', 8, 232, true),
  ('roch-7kg-washing-machine', 'Roch 7kg Twin-Tub Washing Machine', '7kg twin tub, white', 'A 7-kilogram twin-tub washing machine that handles a household''s daily laundry without plumbing. Wash in one tub, spin in the other, then hang. Low power draw and simple controls.', 'appliances', 'Washing Machine', 537500, 63000, 1300, 365, '/products/roch-7kg-washing-machine.jpg', 15, 233, true),
  ('globalstar-3-gas-cooker', 'Globalstar 3-Gas + Oven Cooker', 'Free-standing cooker with electric oven', 'A 50x60cm free-standing cooker with three gas burners, a hot plate and an electric oven with a grill. Cooks a full family meal and bakes in the same unit. Auto-ignition on every burner.', 'appliances', 'Electric Gas Cooker', 664000, 80000, 1600, 365, '/products/globalstar-3-gas-cooker.jpg', 9, 201, true),
  ('pixel-4-burner-cooker', 'Pixel 4-Burner Gas Cooker', '3 gas + 1 electric, countertop', 'A 50x50cm countertop cooker with three gas burners and one electric plate, plus auto-ignition. A practical step up from a charcoal stove: faster cooking, no smoke and no soot on your pots. 1-year warranty.', 'appliances', 'Electric Gas Cooker', 165000, 19000, 400, 365, '/products/pixel-4-burner-cooker.jpg', 25, 202, true),
  ('adh-20l-microwave', 'ADH 20L Digital Microwave', '20 litres, digital controls', 'A 20-litre digital microwave with quick-defrost, preset cooking times and a child lock. Reheats food in minutes and takes the pressure off the main cooker at peak times. 1-year warranty.', 'appliances', 'Microwave', 187250, 23000, 450, 365, '/products/adh-20l-microwave.jpg', 20, 203, true),
  ('hisense-25l-microwave', 'Hisense 25L Grill Microwave', '25 litres with grill function', 'A 25-litre Hisense microwave with a grill element, so it reheats, defrosts and browns. A larger cavity fits a family dish or a whole chicken. 2-year warranty.', 'appliances', 'Microwave', 311750, 38000, 750, 365, '/products/hisense-25l-microwave.jpg', 16, 204, true),
  ('hoffmans-5-in-1-blender', 'Hoffmans 5-in-1 Blender', '1.8L jug, grinder and mill', 'A 5-in-1 blender with a 1.8-litre jug plus grinding and milling attachments for spices, groundnuts and coffee. Crushes ice and blends smoothies, sauces and baby food. 1-year warranty.', 'appliances', 'Blenders', 146750, 19000, 350, 365, '/products/hoffmans-5-in-1-blender.jpg', 30, 205, true),
  ('hisense-16-inch-stand-fan', 'Hisense 16" Stand Fan', '16-inch stand fan, wide oscillation', 'A 16-inch Hisense stand fan with three speeds, wide oscillation and adjustable height. Moves air across a sitting room or shop floor and runs on a fraction of an air-conditioner''s power. 2-year warranty.', 'appliances', 'Fans', 228750, 28000, 550, 365, '/products/hisense-16-inch-stand-fan.jpg', 22, 206, true),
  ('tecno-spark-50', 'Tecno Spark 50 128GB', '6.78" display, 6700mAh battery', 'A Tecno Spark 50 with 128GB of storage, 6GB of RAM (expandable), a 6.78-inch display and a 6700mAh battery that comfortably lasts two days. Dual SIM, 50MP camera and a fingerprint reader. Pay it off over 24 months with Lipa Pole Pole.', 'phones', null, 746000, 89000, 900, 730, '/products/tecno-spark-50.jpg', 20, 21, true),
  ('tecno-pop-20', 'Tecno Pop 20 4G 64GB', '6.75" display, 5000mAh battery', 'An affordable 4G phone with a 6.75-inch screen, 64GB of storage, 4GB of RAM and a 5000mAh battery. Dual SIM, face unlock and Android with the Play Store. A solid first smartphone or a dependable second line.', 'phones', null, 498000, 60000, 600, 730, '/products/tecno-pop-20.jpg', 25, 22, true),
  ('infinix-hot-70', 'Infinix Hot 70 128GB', '120Hz display, 6000mAh, 50MP', 'An Infinix Hot 70 with a 120Hz display, 128GB of storage, 8GB of RAM, a 50MP main camera and a 6000mAh battery with fast charging. Smooth scrolling and a screen that stays readable in sunlight.', 'phones', null, 832000, 102000, 1000, 730, '/products/infinix-hot-70.jpg', 18, 23, true),
  ('infinix-note-50', 'Infinix Note 50 256GB', '6.78" screen, 8GB RAM, 50MP', 'An Infinix Note 50 with 256GB of storage, 8GB of RAM, a 6.78-inch display, a 50MP camera and a 5200mAh battery. Built for photos, video and heavy social media use, with a premium finish.', 'phones', null, 1245000, 150000, 1500, 730, '/products/infinix-note-50.jpg', 12, 24, true),
  ('itel-p65', 'Itel P65 128GB', '6.7" display, 5000mAh, 50MP', 'An Itel P65 with 128GB of storage, 4GB of RAM, a 6.7-inch display, a 50MP camera and a 5000mAh battery. A dependable everyday phone at an entry price, with dual SIM and face unlock.', 'phones', null, 455500, 54000, 550, 730, '/products/itel-p65.jpg', 28, 25, true),
  ('samsung-galaxy-a17', 'Samsung Galaxy A17 128GB', '6.7" AMOLED, 128GB, 24-month warranty', 'A Samsung Galaxy A17 with 128GB of storage, 4GB of RAM, a 6.7-inch AMOLED display, a 50MP camera and a 5000mAh battery. Samsung''s long software support and a 24-month warranty make it a safe family phone.', 'phones', null, 746000, 89000, 900, 730, '/products/samsung-galaxy-a17.jpg', 16, 26, true),
  ('samsung-galaxy-a06', 'Samsung Galaxy A06 64GB', '6.7" display, 50MP, 5000mAh', 'A Samsung Galaxy A06 with 64GB of storage, 4GB of RAM, a 6.7-inch display, a 50MP camera and a 5000mAh battery. A budget Samsung that covers calls, WhatsApp, mobile money and light browsing without fuss.', 'phones', null, 413000, 48000, 500, 730, '/products/samsung-galaxy-a06.jpg', 30, 27, true)
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  category = excluded.category,
  subcategory = excluded.subcategory,
  cash_price_ugx = excluded.cash_price_ugx,
  deposit_ugx = excluded.deposit_ugx,
  daily_price_ugx = excluded.daily_price_ugx,
  term_days = excluded.term_days,
  image_url = excluded.image_url,
  stock_quantity = excluded.stock_quantity,
  sort_order = excluded.sort_order,
  is_active = true,
  updated_at = now()
returning slug;

-- More TVs, phones, furniture and small appliances from Jumia Uganda,
-- plus the brand / type filter groups they belong to.
insert into public.products
  (slug, name, tagline, description, category, subcategory,
   cash_price_ugx, deposit_ugx, daily_price_ugx, term_days,
   image_url, stock_quantity, sort_order, is_active)
values
  ('hisense-43-a4q-smart-tv', 'Hisense 43" A4Q Smart TV', '43-inch HD, VIDAA smart, 3-year warranty', 'A 43-inch Hisense smart TV running VIDAA, with built-in Wi-Fi, Free-to-Air and the usual streaming apps. Sharp enough for a sitting room and small enough for a bedroom. 3-year warranty.', 'tv', 'Hisense', 751200, 90000, 1450, 456, '/products/hisense-43-a4q-smart-tv.jpg', 14, 11, true),
  ('hisense-55-a6q-4k-tv', 'Hisense 55" 4K UHD Smart TV', '55-inch 4K, Dolby Vision, VIDAA', 'A 55-inch 4K UHD Hisense with Dolby Vision, HDR and VIDAA smart apps built in. Four times the detail of a standard HD screen, with the ports for a decoder, console and soundbar. 3-year warranty.', 'tv', 'Hisense', 1424000, 170000, 2750, 456, '/products/hisense-55-a6q-4k-tv.jpg', 10, 62, true),
  ('pixel-65-qled-android-tv', 'Pixel 65" QLED Android TV', '65-inch QLED, frameless, Android TV', 'A 65-inch frameless QLED Android TV with the Play Store, Chromecast and voice search from the remote. Quantum-dot colour and a bright panel make it a strong pick for a family room. Delivered and set up by an M-KOPA agent.', 'tv', 'Pixel', 1722600, 195000, 3350, 456, '/products/pixel-65-qled-android-tv.jpg', 8, 122, true),
  ('samsung-55-crystal-uhd-tv', 'Samsung 55" Crystal UHD 4K TV', '55-inch Crystal UHD, Tizen smart', 'Samsung''s 55-inch Crystal UHD 4K set with the Tizen smart platform, built-in Wi-Fi and Free-to-Air. PurColour and HDR keep football, news and movies looking natural. 2-year Samsung warranty.', 'tv', 'Samsung', 2178600, 195000, 4350, 456, '/products/samsung-55-crystal-uhd-tv.jpg', 7, 222, true),
  ('hisense-65-q6-qled-tv', 'Hisense 65" QLED Q6 TV', '65-inch QLED, 4K, Dolby Atmos', 'A 65-inch QLED from Hisense''s Q6 series with 4K UHD, Dolby Vision and Dolby Atmos. The step up from LED: deeper blacks, wider colour and a picture that holds up in a bright room. 3-year warranty.', 'tv', 'Hisense', 2520600, 195000, 5100, 456, '/products/hisense-65-q6-qled-tv.jpg', 6, 281, true),
  ('tcl-65-p7l-qled-tv', 'TCL 65" P7L QLED Google TV', '65-inch QLED, Google TV, 3-year warranty', 'A 65-inch TCL QLED running Google TV, with Quantum Dot colour, HDR and hands-free voice search. Google TV puts Netflix, YouTube and DStv Now on one home screen. 3-year warranty.', 'tv', 'TCL', 2543400, 195000, 5150, 456, '/products/tcl-65-p7l-qled-tv.jpg', 6, 282, true),
  ('samsung-galaxy-a26-5g', 'Samsung Galaxy A26 5G 128GB', '6.7" Super AMOLED, 5G, 50MP', 'A Samsung Galaxy A26 5G with 128GB of storage, 6GB of RAM, a 6.7-inch Super AMOLED screen and a 50MP camera with optical stabilisation. 5G, a 5000mAh battery and six years of Samsung security updates.', 'phones', 'Samsung', 1038500, 126000, 1250, 730, '/products/samsung-galaxy-a26-5g.jpg', 12, 28, true),
  ('tecno-camon-50', 'Tecno Camon 50 256GB', '6.78" screen, 8GB RAM, 6150mAh', 'A Tecno Camon 50 built around the camera: 50MP main sensor, 256GB of storage, 8GB of RAM and a 6150mAh battery that runs well past a day. The 6.78-inch screen is bright enough for outdoor use.', 'phones', 'Tecno', 1366500, 162000, 1650, 730, '/products/tecno-camon-50.jpg', 10, 29, true),
  ('infinix-smart-20', 'Infinix Smart 20 64GB', '6.78" AMOLED 120Hz, 64GB', 'An Infinix Smart 20 with a 6.78-inch 120Hz AMOLED display, 64GB of storage and a large battery for two-day use. A smooth screen and a clean Android build at an entry price.', 'phones', 'Infinix', 536500, 62000, 650, 730, '/products/infinix-smart-20.jpg', 18, 30, true),
  ('redmi-a7-128gb', 'Xiaomi Redmi A7 128GB', '6.88" 120Hz, 128GB, 5000mAh', 'A Xiaomi Redmi A7 with 128GB of storage, a 6.88-inch 120Hz display and a 5000mAh battery. Dual SIM, a 13MP camera and MIUI''s long battery life make it a workhorse for calls and mobile money.', 'phones', 'Xiaomi', 457500, 56000, 550, 730, '/products/redmi-a7-128gb.jpg', 20, 31, true),
  ('redmi-a7-pro-128gb', 'Xiaomi Redmi A7 Pro 128GB', '6.88" 120Hz, 6000mAh, 128GB', 'The Redmi A7 Pro adds a 6000mAh battery and 128GB of storage to the A7 formula, with a 6.88-inch 120Hz screen and a dual camera. Built for people who are away from a charger all day.', 'phones', 'Xiaomi', 706500, 86000, 850, 730, '/products/redmi-a7-pro-128gb.jpg', 14, 32, true),
  ('itel-a200', 'Itel A200 128GB', '128GB storage, dual SIM, large battery', 'An Itel A200 with 128GB of storage, 3GB of RAM and a large battery, in a slim body. Plenty of room for photos, WhatsApp and a couple of apps, at a price that suits a first smartphone.', 'phones', 'Itel', 455500, 54000, 550, 730, '/products/itel-a200.jpg', 22, 33, true),
  ('lasa-open-bookcase', 'LASA 4-Compartment Open Bookcase', 'White, four open compartments', 'A white four-compartment open bookcase that doubles as a display unit for books, files, photos and a TV decoder. Flat-packed with the fittings included, and light enough to move between rooms.', 'furniture', 'Office & Study', 436250, 53000, 1050, 365, '/products/lasa-open-bookcase.jpg', 12, 41, true),
  ('lasa-5-tier-bookcase', 'LASA 5-Tier Adjustable Bookcase', 'Five shelves, adjustable heights', 'A five-tier bookcase with adjustable shelf heights, so tall files and small paperbacks both fit. A practical wall of storage for a home office, shop counter or classroom corner.', 'furniture', 'Office & Study', 435250, 52000, 1050, 365, '/products/lasa-5-tier-bookcase.jpg', 12, 42, true),
  ('mesh-back-office-chair', 'Mesh-Back Adjustable Office Chair', 'Breathable mesh, adjustable height', 'An office chair with a breathable mesh back, adjustable seat height and a swivel base. Cool to sit in through a Kampala afternoon, and sturdy enough for a full working day.', 'furniture', 'Office & Study', 289500, 34000, 700, 365, '/products/mesh-back-office-chair.jpg', 20, 43, true),
  ('ergonomic-office-chair-headrest', 'Ergonomic Office Chair with Headrest', 'Mesh back, headrest, lumbar support', 'An ergonomic office chair with a mesh back, headrest and lumbar support, on a five-point base with castors. Takes the strain off long spreadsheet or dispatch shifts.', 'furniture', 'Office & Study', 393750, 47000, 950, 365, '/products/ergonomic-office-chair-headrest.jpg', 15, 44, true),
  ('lasa-sit-stand-desk', 'LASA Sit-to-Stand Desk', 'Hand-crank height adjustment', 'A desk you can raise or lower with a hand crank, so you can stand for part of the day and sit for the rest. Solid top, tidy cable space and no motor to fail when the power goes off.', 'furniture', 'Office & Study', 913000, 110000, 2200, 365, '/products/lasa-sit-stand-desk.jpg', 8, 45, true),
  ('plastic-dining-set-6-seater', '6-Seater Plastic Dining Set', 'Table plus four chairs, easy to wipe', 'A six-seater plastic dining table with four matching chairs. Wipes clean, shrugs off rain on a veranda and handles a family lunch without a tablecloth. The extra seats take folding chairs.', 'furniture', 'Dining', 392750, 46000, 950, 365, '/products/plastic-dining-set-6-seater.jpg', 16, 91, true),
  ('adh-6l-air-fryer', 'ADH 6L Digital Air Fryer', '6 litres, digital, oil-free frying', 'A 6-litre digital air fryer that crisps chicken, chips and matooke with a spoon of oil instead of a pan of it. Preset programmes, a dishwasher-safe basket and a timer that switches itself off. 1-year warranty.', 'appliances', 'Small Appliances', 128500, 19000, 300, 365, '/products/adh-6l-air-fryer.jpg', 26, 207, true),
  ('midea-8-5l-air-fryer', 'Midea 8.5L Air Fryer', '8.5 litres, rapid air, family size', 'An 8.5-litre Midea air fryer with rapid-air circulation, big enough for a whole chicken or a family portion of chips. Touch controls, preset menus and a non-stick basket that goes in the sink.', 'appliances', 'Small Appliances', 289500, 34000, 700, 365, '/products/midea-8-5l-air-fryer.jpg', 14, 208, true),
  ('saachi-2-8l-rice-cooker', 'Saachi 2.8L Rice Cooker', '2.8 litres with steaming tray', 'A 2.8-litre Saachi rice cooker with a non-stick pot, a steaming tray and a keep-warm setting. Rice, posho and steamed greens without watching a charcoal stove. 1-year warranty.', 'appliances', 'Small Appliances', 139450, 19000, 330, 365, '/products/saachi-2-8l-rice-cooker.jpg', 24, 209, true),
  ('adh-electric-kettle-5l', 'ADH 5L Electric Kettle', '5 litres, cordless, auto shut-off', 'A 5-litre stainless-steel kettle that boils enough water for a flask, a basin and a round of tea in one go. Cordless serving, boil-dry protection and automatic switch-off.', 'appliances', 'Small Appliances', 62800, 19000, 120, 365, '/products/adh-electric-kettle-5l.jpg', 30, 210, true),
  ('adh-water-dispenser-2-tap', 'ADH Hot & Cold Water Dispenser', 'Two taps, hot and cold, with storage', 'A floor-standing water dispenser with separate hot and cold taps and a small storage cabinet underneath for cups and bottles. Hot water for tea, cold water through a Kampala afternoon. 1-year warranty.', 'appliances', 'Water Dispenser', 270250, 33000, 650, 365, '/products/adh-water-dispenser-2-tap.jpg', 15, 211, true)
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  category = excluded.category,
  subcategory = excluded.subcategory,
  cash_price_ugx = excluded.cash_price_ugx,
  deposit_ugx = excluded.deposit_ugx,
  daily_price_ugx = excluded.daily_price_ugx,
  term_days = excluded.term_days,
  image_url = excluded.image_url,
  stock_quantity = excluded.stock_quantity,
  sort_order = excluded.sort_order,
  is_active = true,
  updated_at = now();

-- Give the earlier catalogue the same filter groups the new rows use.
update public.products set subcategory = 'M-KOPA' where category = 'tv' and subcategory is null;
update public.products set subcategory = 'Samsung' where category = 'phones' and slug like 'samsung-%';
update public.products set subcategory = 'Tecno' where category = 'phones' and slug like 'tecno-%';
update public.products set subcategory = 'Infinix' where category = 'phones' and slug like 'infinix-%';
update public.products set subcategory = 'Itel' where category = 'phones' and slug like 'itel-%';
update public.products set subcategory = 'Sofas' where slug = 'sofa-3-seater';
update public.products set subcategory = 'Dining' where slug = 'dining-set-6-seater';
update public.products set subcategory = 'Beds' where slug = 'double-bed-orthopaedic';
update public.products set subcategory = 'Wardrobes' where slug = 'wardrobe-3-door';
update public.products set subcategory = 'Petrol' where category = 'motorbike' and subcategory is null;

-- Make yourself an admin after you create your user in Authentication → Users:
--   update public.profiles set is_admin = true where email = 'you@example.com';
-- scripts/setup-db.mjs does this for you when ADMIN_EMAIL is set.
