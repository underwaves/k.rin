-- ============================================================================
-- ร้าน "ภูติดักฝัน" (Phut Dak Fan) — Seed Data (9 สินค้า ครบ 3 หมวด × 3 ประเภท)
-- ============================================================================

-- 1. CATEGORIES (โซนสินค้า)
insert into public.categories (zone, name_th, subtitle_th, description_th, accent_color, sort_order, is_active)
values
  (
    'preorder',
    'พรีออเดอร์',
    '予約 • จับจองฝันล่วงหน้า',
    'งานผลิตพิเศษตามรอบจำนวนจำกัด พร้อมของแถมเฉพาะรอบพรีออเดอร์ ถักทออย่างประณีตทุกชิ้น',
    '#2FB584',
    1,
    true
  ),
  (
    'giveaway',
    'แจกฟรี',
    '贈呈 • ของขวัญจากผืนป่า',
    'ผลงานดิจิทัลและของที่ระลึกแทนคำขอบคุณจากนักวาด ดาวน์โหลดหรือร่วมรับได้ฟรีสำหรับสมาชิก',
    '#F6D6D9',
    2,
    true
  ),
  (
    'sale',
    'พร้อมส่ง',
    '販売 • คอลเลกชันพร้อมเดินทาง',
    'สินค้าพร้อมจัดส่งทันที แพ็กอย่างอบอุ่นพร้อมการ์ดขอบคุณลายภูติดักฝันทุกออเดอร์',
    '#0F5C45',
    3,
    true
  )
on conflict (zone) do update set
  name_th = excluded.name_th,
  subtitle_th = excluded.subtitle_th,
  description_th = excluded.description_th,
  accent_color = excluded.accent_color,
  sort_order = excluded.sort_order;

-- 2. PRODUCT TYPES (ประเภทสินค้า)
insert into public.product_types (id, slug, name_th, description_th, icon_name, is_digital, sort_order, is_active)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'wallpaper',
    'Wallpaper',
    'ภาพพื้นหลังความละเอียดสูงสำหรับมือถือและเดสก์ท็อป ลายเส้นต้นฉบับ',
    'image',
    true,
    1,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'keychain',
    'พวงกุญแจ',
    'พวงกุญแจอะคริลิกใสพิมพ์สองด้าน พร้อมห่วงและลูกปัดโทนมิ้นมรกต',
    'key-round',
    false,
    2,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'standee',
    'Standee',
    'สแตนดี้อะคริลิกไดคัทฐานฉากชิโจ วางประดับโต๊ะทำงานหรือตู้สะสม',
    'sparkles',
    false,
    3,
    true
  )
on conflict (slug) do update set
  name_th = excluded.name_th,
  description_th = excluded.description_th,
  is_digital = excluded.is_digital;

-- 3. ARTISTS & SHOP OWNER
insert into public.artists (id, name, role_title, bio, avatar_url, owner_type, is_active, sort_order)
values
  (
    '22222222-2222-4222-8222-222222222201',
    'รินเนะ (Rinne)',
    'นักวาดหลัก • ผู้ถักทอความฝัน',
    'นักวาดภาพประกอบที่หลงใหลป่าสนยามค่ำคืน แสงหิ่งห้อย และความละมุนแบบญี่ปุ่น ถ่ายทอดเรื่องราวของภูติดักฝัน ผีเสื้อ และใยไหมแห่งความทรงจำผ่านลายเส้นอบอุ่น',
    '/artworks/artist-rinne.svg',
    'artist',
    true,
    1
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'สตูดิโอภูติดักฝัน',
    'เจ้าของร้าน • ดูแลการจัดส่งและพรีออเดอร์',
    'ดูแลงานพิมพ์ งานผลิตสินค้า การตรวจสอบคุณภาพ แพ็กกิ้งอย่างประณีต และการสื่อสารกับลูกค้าทุกท่านตลอดรอบพรีออเดอร์',
    '/artworks/owner-studio.svg',
    'shop_owner',
    true,
    2
  )
on conflict (id) do nothing;

-- 4. SOCIAL LINKS
insert into public.social_links (id, artist_id, platform, label, handle, url, sort_order, is_active)
values
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201', 'x', 'X (Twitter)', '@rinne_dreamweb', 'https://x.com', 1, true),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', 'instagram', 'Instagram', '@rinne.phutdakfan', 'https://instagram.com', 2, true),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', 'pixiv', 'Pixiv', 'Rinne Studio', 'https://pixiv.net', 3, true),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222201', 'facebook', 'Facebook Page', 'Rinne Artworks', 'https://facebook.com', 4, true),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222202', 'facebook', 'Facebook ร้านค้า', 'ภูติดักฝัน Official Shop', 'https://facebook.com', 1, true),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222202', 'line', 'LINE Official', '@phutdakfan', 'https://line.me', 2, true),
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8333-333333333307', 'instagram', 'Instagram ร้านค้า', '@phutdakfan.shop', 'https://instagram.com', 3, true)
on conflict (id) do nothing;

-- Fix foreign key in last row above if copied — ensure clean artist_id
delete from public.social_links where id = '33333333-3333-4333-8333-333333333307';
insert into public.social_links (id, artist_id, platform, label, handle, url, sort_order, is_active)
values
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222202', 'instagram', 'Instagram ร้านค้า', '@phutdakfan.shop', 'https://instagram.com', 3, true)
on conflict (id) do nothing;

-- 5. PRODUCTS (9 ชิ้น ครบ 3 หมวด × 3 ประเภท)
insert into public.products (
  id, slug, title, subtitle, description, zone, product_type_id,
  price, stock, variants, preorder_start, preorder_end, estimated_ship_date,
  is_digital, is_featured, is_active, sort_order
)
values
  -- PREORDER × 3
  (
    '44444444-4444-4444-8444-444444444401',
    'standee-moonlight-dreamcatcher',
    'Standee ภูติดักฝันใต้แสงจันทร์มิ้น',
    'อะคริลิก 2 ชั้น พิมพ์เอฟเฟกต์โฮโลแกรมละอองหิ่งห้อย',
    'สแตนดี้อะคริลิกใสความหนา 3 มม. สูง 15 ซม. มาพร้อมฐานฉากชิโจลายคลื่น Seigaiha และชิ้นส่วนผีเสื้อห้อยขยับได้เบาๆ แพ็กในซองกระดาษ Washi ประทับตรา Hanko เฉพาะรอบพรีออเดอร์เท่านั้น',
    'preorder',
    '11111111-1111-4111-8111-111111111103',
    390,
    45,
    '["รุ่นปกติ (15 ซม.)", "รุ่นพิเศษ + ฉากหลังชิโจเรืองแสง"]'::jsonb,
    now() - interval '3 days',
    now() + interval '21 days',
    'กลางเดือนถัดไป (ประมาณ 20-25 วันหลังปิดพรี)',
    false,
    true,
    true,
    1
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    'keychain-silk-spider-spirit',
    'พวงกุญแจลูกแก้วใยแมงมุมหิ่งห้อย',
    'พวงกุญแจอะคริลิกเขย่าได้ (Shaker) พร้อมลูกปัดมรกต',
    'พวงกุญแจอะคริลิก Shaker รูปห่วงดักฝัน ด้านในบรรจุผีเสื้อจิ๋วและเม็ดหิ่งห้อยสีทองอ่อน มาพร้อมตะขอรูปพระจันทร์เสี้ยวสีทองแชมเปญ เหมาะสำหรับห้อยกระเป๋าหรือพวงกุญแจคู่ใจ',
    'preorder',
    '11111111-1111-4111-8111-111111111102',
    220,
    60,
    '["ตะขอทองแชมเปญ", "ตะขอมิ้นพาสเทล"]'::jsonb,
    now() - interval '2 days',
    now() + interval '18 days',
    'ปลายเดือนหน้า',
    false,
    true,
    true,
    2
  ),
  (
    '44444444-4444-4444-8444-444444444403',
    'wallpaper-pack-shoji-night-forest',
    'Wallpaper Pack ป่าหิ่งห้อยและฉากชิโจ (4K Exclusive)',
    'ชุดภาพพื้นหลัง 4 ภาพ (มือถือ + แท็บเล็ต + เดสก์ท็อป 4K)',
    'คอลเลกชันภาพวาดพิเศษในธีมค่ำคืนป่าสนมิ้น รวม 4 มุมมอง พร้อมเวอร์ชันมีและไม่มีลายน้ำตัวอักษร 夢 ส่งไฟล์ความละเอียดสูงผ่านบัญชีสมาชิกทันทีเมื่อเปิดรอบรับไฟล์',
    'preorder',
    '11111111-1111-4111-8111-111111111101',
    129,
    999,
    '["ชุดครบทุกอุปกรณ์ (PNG 4K)"]'::jsonb,
    now() - interval '1 day',
    now() + interval '14 days',
    'เปิดดาวน์โหลดทันทีหลังยืนยันการชำระเงิน',
    true,
    false,
    true,
    3
  ),

  -- GIVEAWAY × 3
  (
    '44444444-4444-4444-8444-444444444404',
    'wallpaper-free-emerald-butterfly',
    'Wallpaper แจกฟรี ผีเสื้อแห่งความฝัน (夢・蝶)',
    'ภาพพื้นหลังมือถือความละเอียดสูง แจกแทนคำขอบคุณ',
    'ภาพพื้นหลังมือถือโทนเขียวมรกตมิ้น ผีเสื้อเรืองแสงท่ามกลางห่วงดักฝันและกลีบซากุระบางเบา เข้าสู่ระบบแล้วกดดาวน์โหลดไปใช้ได้ฟรีทันที (สำหรับใช้ส่วนตัวเท่านั้น)',
    'giveaway',
    '11111111-1111-4111-8111-111111111101',
    0,
    999,
    '["มือถือ 9:19.5 (Full HD+)", "เดสก์ท็อป 16:9 (4K)"]'::jsonb,
    null,
    null,
    'ดาวน์โหลดได้ทันทีหลังเข้าสู่ระบบ',
    true,
    true,
    true,
    4
  ),
  (
    '44444444-4444-4444-8444-444444444405',
    'keychain-giveaway-mini-spider',
    'พวงกุญแจจิ๋ว น้องแมงมุมทอฝัน (กิจกรรมแจก)',
    'ของที่ระลึกจำนวนจำกัด แจกให้ผู้ติดตามร้านภูติดักฝัน',
    'พวงกุญแจขนาดมินิ 4 ซม. ลายน้องแมงมุมตัวจิ๋วห้อยเส้นไหมพร้อมลูกปัดสีทองอ่อน แจกฟรีสำหรับสมาชิก (ชำระเฉพาะค่าจัดส่งตามรอบ หรือรับร่วมกับออเดอร์อื่นได้)',
    'giveaway',
    '11111111-1111-4111-8111-111111111102',
    0,
    12,
    '["ลายแมงมุมจิ๋วมิ้น"]'::jsonb,
    null,
    null,
    'จัดส่งภายใน 3-5 วันทำการ',
    false,
    true,
    true,
    5
  ),
  (
    '44444444-4444-4444-8444-444444444406',
    'standee-giveaway-mini-hanko',
    'Mini Standee ตราประทับภูติแห่งฝันดี (แจกพิเศษ)',
    'สแตนดี้ขนาดพกพา 6 ซม. ที่ระลึกครบ 1,000 ผู้ติดตาม',
    'มินิสแตนดี้รูปตราประทับ Hanko สีชมพูบลัชและห่วงดักฝันสีมรกต ผลิตจำนวนจำกัดเพื่อแจกฉลองเปิดร้านภูติดักฝัน',
    'giveaway',
    '11111111-1111-4111-8111-111111111103',
    0,
    5,
    '["รุ่นฉลองเปิดร้าน (6 ซม.)"]'::jsonb,
    null,
    null,
    'จัดส่งภายใน 3-5 วันทำการ',
    false,
    false,
    true,
    6
  ),

  -- SALE × 3
  (
    '44444444-4444-4444-8444-444444444407',
    'standee-sale-night-bird-sanctuary',
    'Standee วิหคเงาจันทร์และขนนกดักฝัน',
    'สินค้าพร้อมส่ง • อะคริลิกเคลือบด้านกันรอย',
    'สแตนดี้ฉากเงาวิหคบินผ่านห่วงดักฝันและกิ่งเฟิร์นยามค่ำ พิมพ์คมชัดสองด้าน เคลือบผิวด้านนุ่มนวลเหมือนกระดาษญี่ปุ่น พร้อมส่งทันทีไม่ต้องรอพรี',
    'sale',
    '11111111-1111-4111-8111-111111111103',
    350,
    14,
    '["ขนาด 12 ซม. พร้อมฐานคลื่น Seigaiha"]'::jsonb,
    null,
    null,
    'พร้อมจัดส่งภายใน 1-2 วันทำการ',
    false,
    true,
    true,
    7
  ),
  (
    '44444444-4444-4444-8444-444444444408',
    'keychain-sale-sakura-dream-feather',
    'พวงกุญแจขนนกซากุระและลูกปัดมรกต',
    'สินค้าพร้อมส่ง • อะคริลิกประกายมุก',
    'พวงกุญแจทรงขนนกดักฝันแต่งกลีบซากุระสีบลัชและลูกปัดสีเขียวมิ้น แสงสะท้อนละมุนเมื่อกระทบแดด มาพร้อมการ์ดรองลายม้วนภาพ Kakemono',
    'sale',
    '11111111-1111-4111-8111-111111111102',
    185,
    3,
    '["ขนนกมิ้น-ซากุระ", "ขนนกเขียวป่า-ทองอ่อน"]'::jsonb,
    null,
    null,
    'พร้อมจัดส่งภายใน 1-2 วันทำการ',
    false,
    true,
    true,
    8
  ),
  (
    '44444444-4444-4444-8444-444444444409',
    'wallpaper-sale-fern-firefly-scroll',
    'Wallpaper คอลเลกชันม้วนภาพใบเฟิร์นเรืองแสง',
    'ไฟล์ดิจิทัลพร้อมโหลดทันที • ความละเอียด Ultra HD',
    'ภาพพื้นหลังสไตล์ม้วนภาพญี่ปุ่น Kakemono ลายใบเฟิร์น ห่วงดักฝัน และฝูงหิ่งห้อยเรืองแสง มีทั้งแนวตั้งสำหรับสมาร์ทโฟนและแนวนอนสำหรับหน้าจอคอมพิวเตอร์',
    'sale',
    '11111111-1111-4111-8111-111111111101',
    89,
    999,
    '["ชุดมือถือ + เดสก์ท็อป (3 ไฟล์)"]'::jsonb,
    null,
    null,
    'ดาวน์โหลดได้ทันทีหลังตรวจสลิป',
    true,
    false,
    true,
    9
  )
on conflict (slug) do nothing;

-- 6. PRODUCT IMAGES
insert into public.product_images (id, product_id, url, alt_text, sort_order)
values
  ('55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444401', '/artworks/prod-preorder-standee.svg', 'Standee ภูติดักฝันใต้แสงจันทร์มิ้น', 0),
  ('55555555-5555-4555-8555-555555555502', '44444444-4444-4444-8444-444444444402', '/artworks/prod-preorder-keychain.svg', 'พวงกุญแจลูกแก้วใยแมงมุมหิ่งห้อย', 0),
  ('55555555-5555-4555-8555-555555555503', '44444444-4444-4444-8444-444444444403', '/artworks/prod-preorder-wallpaper.svg', 'Wallpaper Pack ป่าหิ่งห้อยและฉากชิโจ', 0),
  ('55555555-5555-4555-8555-555555555504', '44444444-4444-4444-8444-444444444404', '/artworks/prod-giveaway-wallpaper.svg', 'Wallpaper แจกฟรี ผีเสื้อแห่งความฝัน', 0),
  ('55555555-5555-4555-8555-555555555505', '44444444-4444-4444-8444-444444444405', '/artworks/prod-giveaway-keychain.svg', 'พวงกุญแจจิ๋ว น้องแมงมุมทอฝัน', 0),
  ('55555555-5555-4555-8555-555555555506', '44444444-4444-4444-8444-444444444406', '/artworks/prod-giveaway-standee.svg', 'Mini Standee ตราประทับภูติแห่งฝันดี', 0),
  ('55555555-5555-4555-8555-555555555507', '44444444-4444-4444-8444-444444444407', '/artworks/prod-sale-standee.svg', 'Standee วิหคเงาจันทร์และขนนกดักฝัน', 0),
  ('55555555-5555-4555-8555-555555555508', '44444444-4444-4444-8444-444444444408', '/artworks/prod-sale-keychain.svg', 'พวงกุญแจขนนกซากุระและลูกปัดมรกต', 0),
  ('55555555-5555-4555-8555-555555555509', '44444444-4444-4444-8444-444444444409', '/artworks/prod-sale-wallpaper.svg', 'Wallpaper คอลเลกชันม้วนภาพใบเฟิร์นเรืองแสง', 0)
on conflict (id) do nothing;

-- 7. PRODUCT FILES (ตัวอย่างไฟล์ดิจิทัลสำหรับ Wallpaper)
insert into public.product_files (id, product_id, file_name, storage_path, file_size, mime_type)
values
  ('66666666-6666-4666-8666-666666666601', '44444444-4444-4444-8444-444444444404', 'phutdakfan-emerald-butterfly-wallpaper.svg', 'wallpapers/prod-giveaway-wallpaper.svg', 18420, 'image/svg+xml'),
  ('66666666-6666-4666-8666-666666666602', '44444444-4444-4444-8444-444444444403', 'phutdakfan-shoji-night-forest-pack.svg', 'wallpapers/prod-preorder-wallpaper.svg', 21300, 'image/svg+xml'),
  ('66666666-6666-4666-8666-666666666603', '44444444-4444-4444-8444-444444444409', 'phutdakfan-fern-firefly-scroll.svg', 'wallpapers/prod-sale-wallpaper.svg', 19840, 'image/svg+xml')
on conflict (id) do nothing;

-- 8. SETTINGS (แก้ไขได้จากหลังบ้าน ไม่ hardcode)
insert into public.settings (key, value, description)
values
  (
    'payment',
    '{
      "bank_name": "ธนาคารไทยพาณิชย์ (SCB)",
      "account_number": "432-137751-6",
      "account_name": "ร้าน Suichou โดย สตูดิโอรินเนะ",
      "qr_image_url": "",
      "shipping_fee": 45,
      "free_shipping_threshold": 800,
      "payment_note": "กรุณาโอนยอดตามจริงและแนบสลิปที่มีวันที่และเวลาชัดเจน ระบบจะตรวจสอบภายใน 24 ชั่วโมง"
    }'::jsonb,
    'ข้อมูลบัญชีธนาคารและค่าจัดส่ง'
  ),
  (
    'site_content',
    '{
      "shop_name": "Suichou",
      "shop_name_jp": "夢の精霊",
      "hero_slogan": "ถักทอฝันละมุนจากป่ายามค่ำคืน สู่งานศิลปะและของสะสมที่คุณสัมผัสได้",
      "about_title": "เมื่อใยแมงมุมแสงจันทร์ โอบอุ้มความฝันอันอ่อนโยน",
      "about_description": "Suichou คือพื้นที่เล็กๆ ของนักวาดที่ตั้งใจถ่ายทอดบรรยากาศป่าสนยามค่ำคืน หิ่งห้อยเรืองแสง และความเรียบหรูแบบญี่ปุ่นลงบนสินค้าสะสมทุกชิ้น ไม่ว่าจะเป็นงานพรีออเดอร์ลิมิเต็ด ของแจกแทนคำขอบคุณ หรือผลงานพร้อมส่ง ทุกชิ้นผ่านการออกแบบและตรวจคุณภาพด้วยหัวใจ",
      "stat_artworks": 48,
      "stat_preorders": 16,
      "stat_dreamers": 1280
    }'::jsonb,
    'เนื้อหาแนะนำร้านและตัวเลขสถิติหน้าแรก'
  ),
  (
    'contact',
    '{
      "email": "hello@suichou.studio",
      "line_id": "@suichou",
      "facebook": "Suichou Official Shop",
      "instagram": "@suichou.shop",
      "x_handle": "@rinne_dreamweb",
      "hours": "ตอบแชททุกวัน 10:00 – 21:00 น."
    }'::jsonb,
    'ช่องทางติดต่อร้านค้า'
  )
on conflict (key) do update set
  value = excluded.value,
  description = excluded.description;
