-- ============================================================================
-- OPTIONAL SAMPLE CATALOG SEED FOR TURBO VAULT DIE-CAST COLLECTIBLES
-- Run after 001_initial_schema.sql in Supabase SQL Editor
-- ============================================================================

INSERT INTO public.products (
  id, category_id, name, slug, brand, sku, description, condition, scale, series, year,
  price_inr, discount_percent, stock_qty, is_featured, is_new_arrival, is_best_seller, is_active
)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    (SELECT id FROM public.categories WHERE slug = 'hot-wheels'),
    'Hot Wheels 2024 ''70 Dodge Charger R/T',
    'hot-wheels-2024-70-dodge-charger-rt',
    'Hot Wheels',
    'HW-MUS-70CHR',
    'Classic American muscle brought to life in 1:64 die-cast scale. Features burnt orange metallic paint, matte black hood scoop, exposed chrome supercharger, and crisp 5-spoke performance wheels on a mint factory-sealed card.',
    'Mint / Factory Sealed Card', '1:64', 'Muscle Mania', 2024,
    499, 20, 14, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    (SELECT id FROM public.categories WHERE slug = 'majorette'),
    'Majorette Porsche 911 GT3 Cup Edition',
    'majorette-porsche-911-gt3-cup-edition',
    'Majorette',
    'MJR-POR-911GT3',
    'Precision German track engineering from Majorette Racing Edition. Includes working suspension, detailed cockpit, opening doors, and authentic motorsport livery.',
    'Mint / Sealed Blister + Collector Card', '1:64', 'Racing Edition', 2025,
    499, 0, 9, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    (SELECT id FROM public.categories WHERE slug = 'premium-collection'),
    'Hot Wheels Premium Nissan Skyline GT-R (BNR34)',
    'hot-wheels-premium-nissan-skyline-gtr-r34',
    'Hot Wheels',
    'HWP-JDM-R34',
    'Car Culture Metal/Metal casting with Real Riders rubber tires. Finished in iconic Bayside Blue with razor-sharp tampo detailing across headlamps, tail lights, and GT-R badging.',
    'Mint / Premium Card + Protector Case', '1:64', 'Car Culture', 2025,
    999, 25, 5, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    (SELECT id FROM public.categories WHERE slug = 'majorette'),
    'Majorette Mercedes-AMG GT R Pro',
    'majorette-mercedes-amg-gt-r-pro',
    'Majorette',
    'MJR-AMG-GTR',
    'Finished in satin emerald green with aero rear wing and yellow brake caliper detailing. Features metal chassis, rolling suspension, and opening hood.',
    'Mint / Factory Sealed', '1:64', 'Deluxe Edition', 2025,
    599, 0, 11, TRUE, TRUE, FALSE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    (SELECT id FROM public.categories WHERE slug = 'hot-wheels'),
    'Hot Wheels ''92 Honda NSX Type R',
    'hot-wheels-92-honda-nsx-type-r',
    'Hot Wheels',
    'HW-JDM-NSX92',
    'A golden-era Japanese mid-engine legend in Sunburst Yellow with contrasting black canopy and bronze 6-spoke wheels. Crisp card edges for serious JDM collectors.',
    'Mint / Factory Sealed Card', '1:64', 'HW J-Imports', 2024,
    449, 0, 18, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    (SELECT id FROM public.categories WHERE slug = 'majorette'),
    'Majorette Lamborghini Countach LP500S',
    'majorette-lamborghini-countach-lp500s',
    'Majorette',
    'MJR-LAM-CNT',
    'Heritage Italian wedge supercar in pearl white with red interior detailing and classic phone-dial style alloy wheels. Features Majorette die-cast suspension.',
    'Mint / Sealed Collector Box', '1:64', 'Vintage Classics', 2024,
    599, 0, 7, TRUE, TRUE, FALSE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111107',
    (SELECT id FROM public.categories WHERE slug = 'limited-edition'),
    'Hot Wheels Heritage F40 Competizione Limited',
    'hot-wheels-heritage-f40-competizione-limited',
    'Hot Wheels',
    'HWL-ITA-F40',
    'Limited collector vault release celebrating 1980s twin-turbocharged Italian heritage. Full die-cast metal body and base with Real Riders racing slicks.',
    'Mint / Acrylic Display Case', '1:64', 'Vault Limited Edition', 2025,
    1599, 15, 3, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111108',
    (SELECT id FROM public.categories WHERE slug = 'premium-collection'),
    'Hot Wheels Exotic Envy McLaren P1',
    'hot-wheels-exotic-envy-mclaren-p1',
    'Hot Wheels',
    'HWP-EXO-P1',
    'Volcano Orange hybrid hypercar from the Exotic Envy Premium series. Metal/Metal construction, Real Riders 10-spoke wheels, and detailed carbon aero trim.',
    'Mint / Factory Sealed Card', '1:64', 'Exotic Envy', 2024,
    899, 15, 8, FALSE, FALSE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111109',
    (SELECT id FROM public.categories WHERE slug = 'premium-collection'),
    'Hot Wheels Premium Toyota Supra MK4 (A80)',
    'hot-wheels-premium-toyota-supra-mk4',
    'Hot Wheels',
    'HWP-JDM-A80',
    'Iconic orange A80 Supra with silver side decals, tall rear wing, and rubber-tread Real Riders wheels. A centerpiece for any JDM showcase.',
    'Mint / Sealed + Protector', '1:64', 'Street Tuners', 2025,
    1199, 20, 4, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111110',
    (SELECT id FROM public.categories WHERE slug = 'majorette'),
    'Majorette BMW M3 E30 Motorsport Heritage',
    'majorette-bmw-m3-e30-motorsport',
    'Majorette',
    'MJR-BMW-E30',
    'Alpine white DTM homologation legend featuring tri-color racing stripes, deep-dish motorsport wheels, and opening doors.',
    'Mint / Factory Sealed', '1:64', 'Touring Legends', 2025,
    649, 10, 12, FALSE, TRUE, FALSE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    (SELECT id FROM public.categories WHERE slug = 'hot-wheels'),
    'Hot Wheels Ford Mustang Shelby GT500',
    'hot-wheels-ford-mustang-shelby-gt500',
    'Hot Wheels',
    'HW-MUS-GT500',
    'Metallic midnight blue Mustang Shelby GT500 with twin white Le Mans racing stripes and aggressive front splitter.',
    'Mint / Factory Sealed Card', '1:64', 'HW Speed Graphics', 2024,
    399, 25, 20, FALSE, FALSE, TRUE, TRUE
  ),
  (
    '11111111-1111-4111-8111-111111111112',
    (SELECT id FROM public.categories WHERE slug = 'limited-edition'),
    'Majorette Audi R8 LMS GT3 Black Series',
    'majorette-audi-r8-lms-gt3-black-series',
    'Majorette',
    'MJR-AUD-R8LMS',
    'Limited matte gunmetal-black endurance racer with crimson aero accents, rear carbon wing, and numbered collector packaging.',
    'Mint / Collector Metal Tin', '1:64', 'Black Edition', 2025,
    799, 0, 2, TRUE, TRUE, FALSE, TRUE
  )
ON CONFLICT (sku) DO NOTHING;

INSERT INTO public.product_images (product_id, url, alt_text, sort_order, is_primary)
VALUES
  ('11111111-1111-4111-8111-111111111101', '/images/products/charger-70.jpg', 'Hot Wheels 2024 ''70 Dodge Charger R/T', 0, TRUE),
  ('11111111-1111-4111-8111-111111111102', '/images/products/porsche-911-gt3.jpg', 'Majorette Porsche 911 GT3 Cup Edition', 0, TRUE),
  ('11111111-1111-4111-8111-111111111103', '/images/products/skyline-gtr.jpg', 'Hot Wheels Premium Nissan Skyline GT-R BNR34', 0, TRUE),
  ('11111111-1111-4111-8111-111111111104', '/images/products/amg-gtr.jpg', 'Majorette Mercedes-AMG GT R Pro', 0, TRUE),
  ('11111111-1111-4111-8111-111111111105', '/images/products/honda-nsx.jpg', 'Hot Wheels ''92 Honda NSX Type R', 0, TRUE),
  ('11111111-1111-4111-8111-111111111106', '/images/products/lamborghini-countach.jpg', 'Majorette Lamborghini Countach LP500S', 0, TRUE),
  ('11111111-1111-4111-8111-111111111107', '/images/products/ferrari-f40.jpg', 'Hot Wheels Heritage F40 Competizione Limited', 0, TRUE),
  ('11111111-1111-4111-8111-111111111108', '/images/products/mclaren-p1.jpg', 'Hot Wheels Exotic Envy McLaren P1', 0, TRUE),
  ('11111111-1111-4111-8111-111111111109', '/images/products/supra-mk4.jpg', 'Hot Wheels Premium Toyota Supra MK4', 0, TRUE),
  ('11111111-1111-4111-8111-111111111110', '/images/products/bmw-m3-e30.jpg', 'Majorette BMW M3 E30 Motorsport Heritage', 0, TRUE),
  ('11111111-1111-4111-8111-111111111111', '/images/products/mustang-gt500.jpg', 'Hot Wheels Ford Mustang Shelby GT500', 0, TRUE),
  ('11111111-1111-4111-8111-111111111112', '/images/products/audi-r8-lms.jpg', 'Majorette Audi R8 LMS GT3 Black Series', 0, TRUE)
ON CONFLICT DO NOTHING;
