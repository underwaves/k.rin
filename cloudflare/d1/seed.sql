-- ============================================================================
-- Suichou (Dreamcatcher Atelier) — Production Baseline Seed for Cloudflare D1
-- ============================================================================

-- 1. Main Admin Account (Password stored as PBKDF2-SHA256 100,000-iteration hash)
INSERT OR IGNORE INTO users (
  id, email, password_hash, full_name, phone, role, email_verified, is_suspended, admin_note, saved_addresses
) VALUES (
  'usr-admin-suichou',
  'admin@suichou.studio',
  'pbkdf2_sha256$100000$bff037c938b3e7e41a046483daaf5cfb$9c022958d9addfb33968e700cc989d0eadbe4d55568e49e86c75c5f2535942ab',
  'ผู้ดูแลร้าน Suichou',
  '',
  'admin',
  1,
  0,
  'บัญชีแอดมินหลักของร้าน Suichou',
  '[]'
);

-- 2. Store Zones (preorder / giveaway / sale)
INSERT OR REPLACE INTO categories (id, zone, name_th, subtitle_th, description_th, accent_color, sort_order, is_active) VALUES
('cat-preorder', 'preorder', 'พรีออเดอร์', '予約 • จับจองฝันล่วงหน้า', 'งานผลิตพิเศษตามรอบจำนวนจำกัด พร้อมของแถมเฉพาะรอบพรีออเดอร์ ถักทออย่างประณีตทุกชิ้น', '#2FB584', 1, 1),
('cat-giveaway', 'giveaway', 'แจกฟรี', '贈呈 • ของขวัญจากผืนป่า', 'ผลงานดิจิทัลและของที่ระลึกแทนคำขอบคุณจากนักวาด ดาวน์โหลดหรือร่วมรับได้ฟรีสำหรับสมาชิก', '#F6D6D9', 2, 1),
('cat-sale', 'sale', 'พร้อมส่ง', '販売 • คอลเลกชันพร้อมเดินทาง', 'สินค้าพร้อมจัดส่งทันที แพ็กอย่างอบอุ่นพร้อมการ์ดขอบคุณทุกออเดอร์', '#0F5C45', 3, 1);

-- 3. Default Product Types (editable in /admin/types)
INSERT OR REPLACE INTO product_types (id, slug, name_th, description_th, icon_name, is_digital, sort_order, is_active) VALUES
('11111111-1111-4111-8111-111111111101', 'wallpaper', 'Wallpaper', 'ภาพพื้นหลังความละเอียดสูงสำหรับมือถือและเดสก์ท็อป ลายเส้นต้นฉบับ', 'image', 1, 1, 1),
('11111111-1111-4111-8111-111111111102', 'keychain', 'พวงกุญแจ', 'พวงกุญแจอะคริลิกใสพิมพ์สองด้าน พร้อมห่วงและลูกปัดโทนมิ้นมรกต', 'key-round', 0, 2, 1),
('11111111-1111-4111-8111-111111111103', 'standee', 'Standee', 'สแตนดี้อะคริลิกไดคัท วางประดับโต๊ะทำงานหรือตู้สะสม', 'sparkles', 0, 3, 1);

-- 4. Default Store Settings (editable in /admin/content)
INSERT OR IGNORE INTO settings (key, value_json, description) VALUES
(
  'payment',
  '{"bank_name":"ธนาคารไทยพาณิชย์ (SCB)","account_number":"432-137751-6","account_name":"ร้าน Suichou","qr_image_url":"","shipping_fee":45,"free_shipping_threshold":800,"payment_note":"กรุณาโอนยอดตามจริงและแนบสลิปที่มีวันที่และเวลาชัดเจน ระบบจะตรวจสอบภายใน 24 ชั่วโมง"}',
  'ข้อมูลบัญชีธนาคารและค่าจัดส่ง'
),
(
  'site_content',
  '{"shop_name":"Suichou","shop_name_jp":"夢の精霊","hero_slogan":"ถักทอฝันละมุนจากป่ายามค่ำคืน สู่งานศิลปะและของสะสมที่คุณสัมผัสได้","about_title":"เมื่อใยแมงมุมแสงจันทร์ โอบอุ้มความฝันอันอ่อนโยน","about_description":"Suichou คือพื้นที่เล็กๆ ของนักวาดที่ตั้งใจถ่ายทอดบรรยากาศป่าสนยามค่ำคืน หิ่งห้อยเรืองแสง และความเรียบหรูแบบญี่ปุ่นลงบนสินค้าสะสมทุกชิ้น ไม่ว่าจะเป็นงานพรีออเดอร์ลิมิเต็ด ของแจกแทนคำขอบคุณ หรือผลงานพร้อมส่ง ทุกชิ้นผ่านการออกแบบและตรวจคุณภาพด้วยหัวใจ","stat_artworks":48,"stat_preorders":16,"stat_dreamers":1280}',
  'เนื้อหาแนะนำร้านและตัวเลขสถิติหน้าแรก'
),
(
  'contact',
  '{"email":"hello@suichou.studio","line_id":"@suichou","facebook":"Suichou Official Shop","instagram":"@suichou.shop","x_handle":"@suichou","hours":"ตอบแชททุกวัน 10:00 – 21:00 น."}',
  'ช่องทางติดต่อร้านค้า'
);
