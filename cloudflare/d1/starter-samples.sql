-- ============================================================================
-- Suichou — Starter Sample Data for Client Editing (Editable in /admin)
-- ============================================================================

-- 1. Starter Sample Products (6 items: 2 Preorder, 2 Giveaway, 2 Sale)
INSERT OR IGNORE INTO products (
  id, slug, title, subtitle, description, zone, product_type_id,
  price, stock, variants_json, preorder_start, preorder_end, estimated_ship_date,
  is_digital, is_featured, is_active, sort_order, created_at, updated_at
) VALUES
(
  'prod-sample-01',
  'standee-suichou-moonlight',
  'Standee อะคริลิก Suichou ใต้แสงจันทร์ (ตัวอย่าง)',
  'อะคริลิกใสหนา 4 มม. พิมพ์คมชัดสองด้าน พร้อมฐานฉากป่าสน',
  'สินค้าตัวอย่างสำหรับโซนพรีออเดอร์ — ลูกค้าสามารถแก้ไขชื่อ ราคา รอบพรีออเดอร์ รูปภาพ และรายละเอียดทั้งหมดได้จากเมนู จัดการสินค้า ในระบบหลังบ้าน',
  'preorder',
  '11111111-1111-4111-8111-111111111103',
  390,
  50,
  '["รุ่นปกติ (15 ซม.)","รุ่นพิเศษ + ฉากหลังเรืองแสง"]',
  '2026-11-01T00:00:00.000Z',
  '2026-12-31T16:59:59.000Z',
  'จัดส่งภายใน 14–21 วันหลังปิดรอบพรีออเดอร์',
  0,
  1,
  1,
  1,
  datetime('now', '-6 hours'),
  datetime('now')
),
(
  'prod-sample-02',
  'keychain-dreamweb-firefly',
  'พวงกุญแจลูกแก้วใยแมงมุมหิ่งห้อย (ตัวอย่าง)',
  'อะคริลิกใสตัดไดคัท พร้อมพู่ขนนกและจี้หิ่งห้อยโทนเขียวมรกต',
  'สินค้าตัวอย่างสำหรับโซนพรีออเดอร์ — รองรับการตั้งตัวเลือกสินค้าหลายแบบ สต็อกแยก และวันที่คาดว่าจะจัดส่ง สามารถแก้ไขหรือลบได้จากหลังบ้าน',
  'preorder',
  '11111111-1111-4111-8111-111111111102',
  180,
  80,
  '["ห่วงสีทอง","ห่วงสีเงินมุก"]',
  '2026-11-01T00:00:00.000Z',
  '2026-12-31T16:59:59.000Z',
  'จัดส่งภายใน 14–21 วันหลังปิดรอบพรีออเดอร์',
  0,
  1,
  1,
  2,
  datetime('now', '-5 hours'),
  datetime('now')
),
(
  'prod-sample-03',
  'wallpaper-butterfly-dream-free',
  'Wallpaper แจกฟรี ผีเสื้อแห่งความฝัน 4K (ตัวอย่าง)',
  'ภาพพื้นหลังความละเอียดสูงสำหรับมือถือและเดสก์ท็อป ดาวน์โหลดฟรี',
  'สินค้าตัวอย่างสำหรับโซนแจกฟรี (สินค้าดิจิทัล) — ลูกค้าสามารถอัปโหลดไฟล์จริง (JPG/PNG/PDF/ZIP) แทนไฟล์ตัวอย่างได้จากหลังบ้านเมนู จัดการสินค้า',
  'giveaway',
  '11111111-1111-4111-8111-111111111101',
  0,
  999,
  '["Desktop 4K + Mobile"]',
  NULL,
  NULL,
  'ดาวน์โหลดได้ทันที',
  1,
  1,
  1,
  3,
  datetime('now', '-4 hours'),
  datetime('now')
),
(
  'prod-sample-04',
  'keychain-mini-spider-gift',
  'พวงกุญแจจิ๋ว น้องแมงมุมทอฝัน (ตัวอย่างแจกฟรี)',
  'ของที่ระลึกขนาดพกพา แจกฟรีสำหรับกิจกรรมเปิดร้าน (ชำระเฉพาะค่าส่งหรือรับร่วมกับออเดอร์)',
  'สินค้าตัวอย่างสำหรับโซนแจกฟรี (แบบพัสดุ) — สามารถปรับสต็อก เงื่อนไข หรือเปลี่ยนรูปภาพได้ทันทีในหลังบ้าน',
  'giveaway',
  '11111111-1111-4111-8111-111111111102',
  0,
  30,
  '["รุ่นฉลองเปิดร้าน"]',
  NULL,
  NULL,
  'จัดส่งภายใน 2–3 วันทำการ',
  0,
  0,
  1,
  4,
  datetime('now', '-3 hours'),
  datetime('now')
),
(
  'prod-sample-05',
  'standee-forest-butterfly-ready',
  'Standee ผีเสื้อภูติแห่งป่าสน พร้อมส่ง (ตัวอย่าง)',
  'คอลเลกชันพร้อมส่ง แพ็กกันกระแทกอย่างดีพร้อมการ์ดขอบคุณทุกชิ้น',
  'สินค้าตัวอย่างสำหรับโซนพร้อมส่ง — พร้อมสั่งซื้อและตัดสต็อกได้ทันที สามารถแก้ไขข้อมูล ราคา และอัปโหลดรูปสินค้าจริงได้ในหลังบ้าน',
  'sale',
  '11111111-1111-4111-8111-111111111103',
  320,
  25,
  '["ขนาดมาตรฐาน 12 ซม."]',
  NULL,
  NULL,
  'พร้อมจัดส่งภายใน 1–2 วันทำการ',
  0,
  1,
  1,
  5,
  datetime('now', '-2 hours'),
  datetime('now')
),
(
  'prod-sample-06',
  'wallpaper-fern-firefly-pack',
  'ชุด Wallpaper 4K ป่าเฟิร์น & หิ่งห้อย (ตัวอย่าง)',
  'รวมภาพพื้นหลัง 3 เวอร์ชัน (Desktop / Mobile / Dark Mode) ไม่มีลายน้ำ',
  'สินค้าตัวอย่างสำหรับโซนพร้อมส่ง (สินค้าดิจิทัล) — เมื่อลูกค้าชำระเงินและแอดมินยืนยันสลิปแล้ว จะสามารถกดดาวน์โหลดไฟล์ได้ทันทีในหน้าบัญชีของฉัน',
  'sale',
  '11111111-1111-4111-8111-111111111101',
  99,
  999,
  '["ชุดเต็ม (Desktop + Mobile + Dark Mode)"]',
  NULL,
  NULL,
  'ปลดล็อกดาวน์โหลดทันทีหลังตรวจสลิป',
  1,
  0,
  1,
  6,
  datetime('now', '-1 hours'),
  datetime('now')
);

-- 2. Starter Product Images
INSERT OR IGNORE INTO product_images (id, product_id, url, alt_text, sort_order) VALUES
('img-sample-01', 'prod-sample-01', '/artworks/prod-preorder-standee.svg', 'Standee อะคริลิก Suichou ใต้แสงจันทร์', 0),
('img-sample-02', 'prod-sample-02', '/artworks/prod-preorder-keychain.svg', 'พวงกุญแจลูกแก้วใยแมงมุมหิ่งห้อย', 0),
('img-sample-03', 'prod-sample-03', '/artworks/prod-giveaway-wallpaper.svg', 'Wallpaper แจกฟรี ผีเสื้อแห่งความฝัน 4K', 0),
('img-sample-04', 'prod-sample-04', '/artworks/prod-giveaway-keychain.svg', 'พวงกุญแจจิ๋ว น้องแมงมุมทอฝัน', 0),
('img-sample-05', 'prod-sample-05', '/artworks/prod-sale-standee.svg', 'Standee ผีเสื้อภูติแห่งป่าสน พร้อมส่ง', 0),
('img-sample-06', 'prod-sample-06', '/artworks/prod-sale-wallpaper.svg', 'ชุด Wallpaper 4K ป่าเฟิร์น & หิ่งห้อย', 0);

-- 3. Starter Digital Files for Digital Sample Products
INSERT OR IGNORE INTO product_files (id, product_id, file_name, storage_path, file_size, mime_type) VALUES
('file-sample-03', 'prod-sample-03', 'suichou-butterfly-dream-wallpaper.svg', '/artworks/prod-giveaway-wallpaper.svg', 18432, 'image/svg+xml'),
('file-sample-06', 'prod-sample-06', 'suichou-fern-firefly-pack.svg', '/artworks/prod-sale-wallpaper.svg', 19200, 'image/svg+xml');

-- 4. Starter Artist & Shop Owner Profiles (Editable in /admin/artists)
INSERT OR IGNORE INTO artists (id, name, role_title, bio, avatar_url, owner_type, is_active, sort_order) VALUES
(
  'art-sample-artist',
  'นักวาด Suichou (ตัวอย่าง)',
  'นักวาดภาพประกอบ • ผู้สร้างสรรค์ผลงาน',
  'ข้อมูลตัวอย่างสำหรับแนะนำนักวาด — สามารถเปลี่ยนชื่อ รูปโปรไฟล์ คำแนะนำตัว และเพิ่ม/แก้ไขลิงก์โซเชียลทั้งหมดได้จากหลังบ้านเมนู นักวาด & เจ้าของร้าน',
  '/artworks/artist-rinne.svg',
  'artist',
  1,
  1
),
(
  'art-sample-owner',
  'ร้าน Suichou Official (ตัวอย่าง)',
  'เจ้าของร้าน • ดูแลออเดอร์และจัดส่ง',
  'ข้อมูลตัวอย่างสำหรับช่องทางติดต่อเจ้าของร้าน — แจ้งสถานะรอบพรีออเดอร์ ติดตามพัสดุ และสอบถามเรื่องสั่งซื้อ (แก้ไขหรือลบได้จากหลังบ้านเมนู นักวาด & เจ้าของร้าน)',
  '/artworks/owner-studio.svg',
  'shop_owner',
  1,
  2
);

-- 5. Starter Social Links for Artist & Shop Owner
INSERT OR IGNORE INTO social_links (id, artist_id, platform, label, handle, url, sort_order, is_active) VALUES
('sl-sample-01', 'art-sample-artist', 'x', 'X (Twitter)', '@suichou_art', 'https://x.com', 1, 1),
('sl-sample-02', 'art-sample-artist', 'instagram', 'Instagram', '@suichou.art', 'https://instagram.com', 2, 1),
('sl-sample-03', 'art-sample-artist', 'pixiv', 'Pixiv', 'Suichou Atelier', 'https://www.pixiv.net', 3, 1),
('sl-sample-04', 'art-sample-owner', 'line', 'LINE Official', '@suichou', 'https://line.me', 1, 1),
('sl-sample-05', 'art-sample-owner', 'facebook', 'Facebook', 'Suichou Official Shop', 'https://facebook.com', 2, 1),
('sl-sample-06', 'art-sample-owner', 'instagram', 'Instagram', '@suichou.shop', 'https://instagram.com', 3, 1);

-- 6. Starter Sample Order for Testing /track (Editable in /admin/orders)
INSERT OR IGNORE INTO orders (
  id, order_number, user_id, customer_name, customer_email, customer_phone,
  shipping_address_json, status, subtotal, shipping_fee, total_amount,
  tracking_number, shipping_carrier, note, created_at, updated_at
) VALUES (
  'ord-sample-01',
  'SC-20261120-8899',
  NULL,
  'ลูกค้าตัวอย่าง Suichou',
  'sample@suichou.studio',
  '0891234567',
  '{"full_name":"ลูกค้าตัวอย่าง Suichou","phone":"0891234567","address_line":"88/9 ซอยอารีย์ 4","subdistrict":"สามเสนใน","district":"พญาไท","province":"กรุงเทพมหานคร","postal_code":"10400"}',
  'shipped',
  500,
  45,
  545,
  'TH0199887766A',
  'Flash Express',
  'ออเดอร์ตัวอย่างสำหรับทดสอบระบบติดตามพัสดุ (แก้ไขได้จากเมนู จัดการออเดอร์)',
  datetime('now', '-2 hours'),
  datetime('now')
);

INSERT OR IGNORE INTO order_items (
  id, order_id, product_id, product_title, product_image, zone,
  variant_label, quantity, unit_price, is_digital
) VALUES
('oi-sample-01', 'ord-sample-01', 'prod-sample-05', 'Standee ผีเสื้อภูติแห่งป่าสน พร้อมส่ง (ตัวอย่าง)', '/artworks/prod-sale-standee.svg', 'sale', 'ขนาดมาตรฐาน 12 ซม.', 1, 320, 0),
('oi-sample-02', 'ord-sample-01', 'prod-sample-02', 'พวงกุญแจลูกแก้วใยแมงมุมหิ่งห้อย (ตัวอย่าง)', '/artworks/prod-preorder-keychain.svg', 'preorder', 'ห่วงสีทอง', 1, 180, 0);

-- 7. Discord Social Link for Shop Owner
INSERT OR IGNORE INTO social_links (id, artist_id, platform, label, handle, url, sort_order, is_active) VALUES
('sl-sample-07', 'art-sample-owner', 'discord', 'Discord', 'Suichou Community', 'https://discord.com', 4, 1);
