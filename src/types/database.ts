export type ZoneType = 'preorder' | 'giveaway' | 'sale';

export type OrderStatus =
  | 'pending_payment'
  | 'verifying_slip'
  | 'preparing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export type UserRole = 'customer' | 'admin';

export interface ShippingAddress {
  id?: string;
  label?: string;
  full_name: string;
  phone: string;
  address_line: string;
  subdistrict: string;
  district: string;
  province: string;
  postal_code: string;
  is_default?: boolean;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  avatar_url?: string | null;
  email_verified?: boolean;
  is_suspended?: boolean;
  last_sign_in_at?: string | null;
  admin_note?: string;
  saved_addresses: ShippingAddress[];
  created_at: string;
  updated_at?: string;
}

export interface AuditLog {
  id: string;
  actor_id?: string | null;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface SocialLink {
  id: string;
  artist_id: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  sort_order: number;
  is_active: boolean;
}

export interface Artist {
  id: string;
  name: string;
  role_title: string;
  bio: string;
  avatar_url?: string | null;
  owner_type: 'artist' | 'shop_owner';
  is_active: boolean;
  sort_order: number;
  social_links?: SocialLink[];
}

export interface Category {
  id: string;
  zone: ZoneType;
  name_th: string;
  subtitle_th: string;
  description_th: string;
  accent_color: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductType {
  id: string;
  slug: string;
  name_th: string;
  description_th: string;
  icon_name: string;
  is_digital: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface ProductFile {
  id: string;
  product_id: string;
  file_name: string;
  storage_path: string;
  file_size: number;
  mime_type: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  zone: ZoneType;
  product_type_id: string | null;
  product_type?: ProductType | null;
  price: number;
  stock: number;
  variants: string[];
  preorder_start?: string | null;
  preorder_end?: string | null;
  estimated_ship_date?: string | null;
  is_digital: boolean;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  images: ProductImage[];
  files?: ProductFile[];
  created_at: string;
  updated_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_title: string;
  product_image?: string | null;
  zone: ZoneType;
  variant_label?: string | null;
  quantity: number;
  unit_price: number;
  is_digital: boolean;
}

export interface PaymentSlip {
  id: string;
  order_id: string;
  user_id?: string | null;
  storage_path: string;
  preview_url?: string | null;
  transferred_amount?: number | null;
  transferred_at?: string | null;
  verified_by?: string | null;
  verified_at?: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  status: OrderStatus;
  subtotal: number;
  shipping_fee: number;
  total_amount: number;
  tracking_number?: string | null;
  shipping_carrier?: string | null;
  note?: string | null;
  admin_note?: string | null;
  items: OrderItem[];
  slips?: PaymentSlip[];
  created_at: string;
  updated_at?: string;
}

export interface PaymentSettings {
  bank_name: string;
  account_number: string;
  account_name: string;
  qr_image_url?: string;
  shipping_fee: number;
  free_shipping_threshold: number;
  payment_note: string;
  line_notify_enabled?: boolean;
  line_channel_access_token?: string;
  line_target_id?: string;
}

export interface HeroHighlightItem {
  title: string;
  subtitle: string;
}

export interface OrderStepItem {
  title: string;
  desc: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface SiteContentSettings {
  shop_name: string;
  shop_name_jp: string;
  brand_subtitle?: string;
  splash_tagline?: string;
  hero_badge?: string;
  hero_slogan: string;
  hero_highlights?: HeroHighlightItem[];
  mascot_image_url?: string;
  mascot_name?: string;
  mascot_caption?: string;
  about_title: string;
  about_description: string;
  stat_artworks: number;
  stat_artworks_label?: string;
  stat_preorders: number;
  stat_preorders_label?: string;
  stat_dreamers: number;
  stat_dreamers_label?: string;
  order_steps_title?: string;
  order_steps?: OrderStepItem[];
  footer_description?: string;
  footer_copyright?: string;
}

export interface ContactSettings {
  email: string;
  line_id: string;
  discord?: string;
  discord_url?: string;
  facebook: string;
  facebook_url?: string;
  instagram: string;
  instagram_url?: string;
  x_handle: string;
  x_url?: string;
  hours: string;
  contact_heading?: string;
  contact_description?: string;
  faqs?: FaqItem[];
}

export interface AllSettings {
  payment: PaymentSettings;
  site_content: SiteContentSettings;
  contact: ContactSettings;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  image: string;
  zone: ZoneType;
  price: number;
  quantity: number;
  variant?: string;
  isDigital: boolean;
  maxStock: number;
}
