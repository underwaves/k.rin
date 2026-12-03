import type { AllSettings, Category, ProductType } from '@/types/database';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-preorder',
    zone: 'preorder',
    name_th: 'พรีออเดอร์',
    subtitle_th: '予約 • จับจองฝันล่วงหน้า',
    description_th:
      'งานผลิตพิเศษตามรอบจำนวนจำกัด พร้อมของแถมเฉพาะรอบพรีออเดอร์ ถักทออย่างประณีตทุกชิ้น',
    accent_color: '#2FB584',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'cat-giveaway',
    zone: 'giveaway',
    name_th: 'แจกฟรี',
    subtitle_th: '贈呈 • ของขวัญจากผืนป่า',
    description_th:
      'ผลงานดิจิทัลและของที่ระลึกแทนคำขอบคุณจากนักวาด ดาวน์โหลดหรือร่วมรับได้ฟรีสำหรับสมาชิก',
    accent_color: '#F6D6D9',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'cat-sale',
    zone: 'sale',
    name_th: 'พร้อมส่ง',
    subtitle_th: '販売 • คอลเลกชันพร้อมเดินทาง',
    description_th:
      'สินค้าพร้อมจัดส่งทันที แพ็กอย่างอบอุ่นพร้อมการ์ดขอบคุณทุกออเดอร์',
    accent_color: '#0F5C45',
    sort_order: 3,
    is_active: true,
  },
];

export const SEED_PRODUCT_TYPES: ProductType[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'wallpaper',
    name_th: 'Wallpaper',
    description_th: 'ภาพพื้นหลังความละเอียดสูงสำหรับมือถือและเดสก์ท็อป ลายเส้นต้นฉบับ',
    icon_name: 'image',
    is_digital: true,
    sort_order: 1,
    is_active: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'keychain',
    name_th: 'พวงกุญแจ',
    description_th: 'พวงกุญแจอะคริลิกใสพิมพ์สองด้าน พร้อมห่วงและลูกปัดโทนมิ้นมรกต',
    icon_name: 'key-round',
    is_digital: false,
    sort_order: 2,
    is_active: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'standee',
    name_th: 'Standee',
    description_th: 'สแตนดี้อะคริลิกไดคัท วางประดับโต๊ะทำงานหรือตู้สะสม',
    icon_name: 'sparkles',
    is_digital: false,
    sort_order: 3,
    is_active: true,
  },
];

export const SEED_SETTINGS: AllSettings = {
  payment: {
    bank_name: 'ธนาคารไทยพาณิชย์ (SCB)',
    account_number: '432-137751-6',
    account_name: 'ร้าน Suichou',
    qr_image_url: '',
    shipping_fee: 45,
    free_shipping_threshold: 800,
    payment_note:
      'กรุณาโอนยอดตามจริงและแนบสลิปที่มีวันที่และเวลาชัดเจน ระบบจะตรวจสอบภายใน 24 ชั่วโมง',
  },
  site_content: {
    shop_name: 'Suichou',
    shop_name_jp: '夢の精霊',
    brand_subtitle: 'DREAMCATCHER ATELIER',
    splash_tagline: 'สายลมยามค่ำพัดพาฝีแปรงและแสงหิ่งห้อย มาถักทอเป็นความฝันให้คุณ',
    hero_badge: 'สตูดิโอนักวาด • พรีออเดอร์ / แจก / พร้อมส่ง',
    hero_slogan:
      'ถักทอฝันละมุนจากป่ายามค่ำคืน สู่งานศิลปะและของสะสมที่คุณสัมผัสได้',
    hero_highlights: [
      { title: '100%', subtitle: 'ลายเส้นต้นฉบับโดยนักวาด' },
      { title: '3 โซน', subtitle: 'พรีออเดอร์ • แจกฟรี • พร้อมส่ง' },
      { title: 'แพ็กพิเศษ', subtitle: 'สไตล์กระดาษญี่ปุ่น Washi' },
    ],
    mascot_image_url: '/images/mascot.jpg',
    mascot_name: 'ภูติดักฝันแห่งผืนป่า',
    mascot_caption: '一針一夢 • ทุกเส้นสายถักทอด้วยหัวใจ',
    about_title: 'เมื่อใยแมงมุมแสงจันทร์ โอบอุ้มความฝันอันอ่อนโยน',
    about_description:
      'Suichou คือพื้นที่เล็กๆ ของนักวาดที่ตั้งใจถ่ายทอดบรรยากาศป่าสนยามค่ำคืน หิ่งห้อยเรืองแสง และความเรียบหรูแบบญี่ปุ่นลงบนสินค้าสะสมทุกชิ้น ไม่ว่าจะเป็นงานพรีออเดอร์ลิมิเต็ด ของแจกแทนคำขอบคุณ หรือผลงานพร้อมส่ง ทุกชิ้นผ่านการออกแบบและตรวจคุณภาพด้วยหัวใจ',
    stat_artworks: 48,
    stat_artworks_label: 'ผลงานต้นฉบับ',
    stat_preorders: 16,
    stat_preorders_label: 'รอบพรีออเดอร์',
    stat_dreamers: 1280,
    stat_dreamers_label: 'นักสะสมความฝัน',
    order_steps_title: '4 ขั้นตอนเรียบง่าย สู่ของสะสมชิ้นพิเศษ',
    order_steps: [
      {
        title: 'เลือกชมและหยิบใส่ตะกร้า',
        desc: 'เลือกผลงานจากโซนพรีออเดอร์ แจกฟรี หรือพร้อมส่ง พร้อมเลือกตัวเลือกและจำนวนที่ต้องการ',
      },
      {
        title: 'กรอกข้อมูลจัดส่ง',
        desc: 'ระบุชื่อ เบอร์โทร และที่อยู่ให้ครบถ้วน หากเข้าสู่ระบบไว้สามารถเลือกที่อยู่ที่บันทึกไว้ได้ทันที',
      },
      {
        title: 'โอนเงินและแนบสลิป',
        desc: 'คัดลอกเลขบัญชีโอนเงินอย่างสะดวก แล้วอัปโหลดสลิปพร้อมพรีวิวเพื่อยืนยันคำสั่งซื้อ',
      },
      {
        title: 'ตรวจสลิปและรับความฝันถึงมือ',
        desc: 'ติดตามสถานะทุกขั้นตอนพร้อมเลขพัสดุได้ในหน้าบัญชีลูกค้า หรือดาวน์โหลดไฟล์ Wallpaper ได้ทันที',
      },
    ],
    footer_description:
      'ร้านค้าอย่างเป็นทางการของ Suichou รวบรวมงานพรีออเดอร์ลิมิเต็ด ของแจกแทนคำขอบคุณ และผลงานพร้อมส่งที่ถักทอด้วยความตั้งใจ',
    footer_copyright: 'Suichou (Dreamcatcher Atelier). สงวนลิขสิทธิ์ผลงานศิลปะทุกชิ้น',
  },
  contact: {
    email: 'hello@suichou.studio',
    line_id: '@suichou',
    discord: 'Suichou Community',
    discord_url: 'https://discord.com',
    facebook: 'Suichou Official Shop',
    facebook_url: 'https://facebook.com',
    instagram: '@suichou.shop',
    instagram_url: 'https://instagram.com',
    x_handle: '@suichou',
    x_url: 'https://x.com',
    hours: 'ตอบแชททุกวัน 10:00 – 21:00 น.',
    contact_heading: 'พูดคุยกับทีมงานร้าน Suichou',
    contact_description:
      'มีคำถามเรื่องรอบพรีออเดอร์ ขนาดสินค้า การแพ็กส่ง หรือต้องการอัปเดตที่อยู่จัดส่ง สามารถทักหาเราได้ทุกช่องทางด้านล่าง ยินดีดูแลอย่างอบอุ่นเสมอ',
    faqs: [
      {
        q: 'สั่งสินค้าพรีออเดอร์แล้ว ต้องรอกี่วันจึงจะได้รับพัสดุ?',
        a: 'หลังปิดรับพรีออเดอร์ จะใช้เวลาผลิตและตรวจสอบคุณภาพประมาณ 20–25 วัน โดยสามารถติดตามอัปเดตสถานะและเลขพัสดุได้ตลอดในหน้าบัญชีลูกค้า',
      },
      {
        q: 'โอนเงินและแนบสลิปแล้ว ใช้เวลาตรวจนานไหม?',
        a: 'ทีมงานจะตรวจสอบหลักฐานการโอนเงินภายใน 24 ชั่วโมง เมื่อยืนยันเรียบร้อย สถานะออเดอร์จะเปลี่ยนเป็น "กำลังเตรียมสินค้า" โดยอัตโนมัติ',
      },
      {
        q: 'สินค้าแจกฟรี (Wallpaper) ดาวน์โหลดอย่างไร?',
        a: 'เพียงเข้าสู่ระบบสมาชิก แล้วเปิดหน้าสินค้า Wallpaper หมวดแจกฟรี หรือไปที่แท็บ "ไฟล์ดาวน์โหลด" ในหน้าบัญชีของคุณ ก็สามารถกดดาวน์โหลดไฟล์ความละเอียดสูงได้ทันที',
      },
      {
        q: 'หากต้องการแก้ไขที่อยู่จัดส่งหลังสั่งซื้อแล้ว ต้องทำอย่างไร?',
        a: 'สามารถทักแจ้งหมายเลขออเดอร์พร้อมที่อยู่ใหม่ได้ที่ LINE Official หรืออีเมลด้านบน ก่อนที่สถานะออเดอร์จะเปลี่ยนเป็น "จัดส่งแล้ว"',
      },
    ],
  },
};
