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
   'motorbike', null, 5012500, 450000, 12500, 365,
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
   'motorbike', null, 5245000, 500000, 13000, 365,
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
   'motorbike', null, 5660000, 550000, 14000, 365,
   '/products/honda-ace-125.jpg', 12, 130, true),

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
  ('adh-130l-chest-freezer', 'ADH 130L Chest Freezer', 'Chest freezer with lockable lid', 'A 130-litre chest freezer for homes, shops and restaurants. Holds a week of meat, fish or drinks and keeps its temperature for hours when the power goes off. Lockable sliding lid and a 3-year warranty.', 'appliances', 'Freezer', 518250, 62000, 1250, 365, '/products/adh-130l-chest-freezer.jpg', 12, 161, true),
  ('adh-200l-chest-freezer', 'ADH 200L Chest Freezer', '200 litres, sliding door', 'A 200-litre chest freezer with a sliding glass top, fast-freeze setting and a lockable lid. Built for a busy shop or a large household that buys stock in bulk. 3-year warranty, delivered and set up by an M-KOPA agent.', 'appliances', 'Freezer', 787500, 94000, 1900, 365, '/products/adh-200l-chest-freezer.jpg', 10, 162, true),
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

-- Make yourself an admin after you create your user in Authentication → Users:
--   update public.profiles set is_admin = true where email = 'you@example.com';
-- scripts/setup-db.mjs does this for you when ADMIN_EMAIL is set.
