-- ============================================================================
-- ร้าน "ภูติดักฝัน" (Phut Dak Fan) — Initial Schema, RLS & Storage Policies
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text default '',
  phone text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  avatar_url text,
  saved_addresses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ARTISTS (นักวาด และ เจ้าของร้าน)
create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text not null default 'นักวาดภาพประกอบ',
  bio text not null default '',
  avatar_url text,
  owner_type text not null default 'artist' check (owner_type in ('artist', 'shop_owner')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. SOCIAL LINKS
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  platform text not null, -- x, instagram, facebook, pixiv, tiktok, line, website, etc.
  label text not null,
  handle text default '',
  url text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. CATEGORIES (โซนสินค้า: พรีออเดอร์ / แจก / ขาย)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  zone text not null unique check (zone in ('preorder', 'giveaway', 'sale')),
  name_th text not null,
  subtitle_th text not null default '',
  description_th text not null default '',
  accent_color text not null default '#2FB584',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. PRODUCT TYPES (ประเภทสินค้า เช่น Wallpaper, พวงกุญแจ, Standee)
create table if not exists public.product_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_th text not null,
  description_th text not null default '',
  icon_name text not null default 'sparkles',
  is_digital boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  zone text not null references public.categories(zone) on update cascade,
  product_type_id uuid references public.product_types(id) on delete set null,
  price numeric(10, 2) not null default 0 check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  variants jsonb not null default '[]'::jsonb,
  preorder_start timestamptz,
  preorder_end timestamptz,
  estimated_ship_date text,
  is_digital boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. PRODUCT IMAGES
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 8. PRODUCT FILES (ไฟล์ดิจิทัลสำหรับดาวน์โหลด เช่น Wallpaper ความละเอียดสูง)
create table if not exists public.product_files (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  file_size bigint not null default 0,
  mime_type text not null default 'application/octet-stream',
  created_at timestamptz not null default now()
);

-- 9. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null default '',
  customer_phone text not null,
  shipping_address jsonb not null default '{}'::jsonb,
  status text not null default 'pending_payment' check (
    status in (
      'pending_payment',
      'verifying_slip',
      'preparing',
      'shipped',
      'completed',
      'cancelled'
    )
  ),
  subtotal numeric(10, 2) not null default 0 check (subtotal >= 0),
  shipping_fee numeric(10, 2) not null default 0 check (shipping_fee >= 0),
  total_amount numeric(10, 2) not null default 0 check (total_amount >= 0),
  tracking_number text,
  shipping_carrier text,
  note text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_title text not null,
  product_image text,
  zone text not null,
  variant_label text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null default 0 check (unit_price >= 0),
  is_digital boolean not null default false,
  created_at timestamptz not null default now()
);

-- 11. PAYMENT SLIPS
create table if not exists public.payment_slips (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  storage_path text not null,
  transferred_amount numeric(10, 2),
  transferred_at timestamptz,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- 12. SETTINGS (ตั้งค่าร้าน, บัญชีโอนเงิน, เนื้อหาหน้าแรก, ติดต่อ)
create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text default '',
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
create index if not exists idx_products_zone_active on public.products(zone, is_active);
create index if not exists idx_products_type on public.products(product_type_id);
create index if not exists idx_product_images_product on public.product_images(product_id, sort_order);
create index if not exists idx_orders_user on public.orders(user_id, created_at desc);
create index if not exists idx_orders_status on public.orders(status, created_at desc);
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_payment_slips_order on public.payment_slips(order_id);

-- ============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_artists_updated_at on public.artists;
create trigger set_artists_updated_at
  before update on public.artists
  for each row execute function public.handle_updated_at();

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

drop trigger if exists set_settings_updated_at on public.settings;
create trigger set_settings_updated_at
  before update on public.settings
  for each row execute function public.handle_updated_at();

-- ป้องกันลูกค้าแก้ role ของตัวเองผ่าน REST API
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'ไม่อนุญาตให้เปลี่ยนสิทธิ์ผู้ใช้งานด้วยตนเอง';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role on public.profiles;
create trigger guard_profile_role
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.artists enable row level security;
alter table public.social_links enable row level security;
alter table public.categories enable row level security;
alter table public.product_types enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_files enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_slips enable row level security;
alter table public.settings enable row level security;

-- PROFILES
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- ARTISTS & SOCIAL LINKS (สาธารณะอ่านรายการที่เปิดใช้งาน, แอดมินจัดการทั้งหมด)
create policy "artists_public_read"
  on public.artists for select
  using (is_active = true or public.is_admin());

create policy "artists_admin_all"
  on public.artists for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "social_links_public_read"
  on public.social_links for select
  using (is_active = true or public.is_admin());

create policy "social_links_admin_all"
  on public.social_links for all
  using (public.is_admin())
  with check (public.is_admin());

-- CATEGORIES & PRODUCT TYPES
create policy "categories_public_read"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "categories_admin_all"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "product_types_public_read"
  on public.product_types for select
  using (is_active = true or public.is_admin());

create policy "product_types_admin_all"
  on public.product_types for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCTS (สาธารณะเห็นเฉพาะที่ is_active = true)
create policy "products_public_read_active"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "products_admin_all"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCT IMAGES
create policy "product_images_public_read"
  on public.product_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.is_active = true
    )
  );

create policy "product_images_admin_all"
  on public.product_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCT FILES (เฉพาะผู้ล็อกอินดูเมทาดาต้าของสินค้าที่เปิดแสดง หรือแอดมิน)
create policy "product_files_auth_read"
  on public.product_files for select
  using (
    public.is_admin()
    or (
      auth.uid() is not null
      and exists (
        select 1 from public.products p
        where p.id = product_files.product_id and p.is_active = true
      )
    )
  );

create policy "product_files_admin_all"
  on public.product_files for all
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS (ลูกค้าเห็นเฉพาะออเดอร์ตัวเอง, แอดมินเห็นและจัดการทั้งหมด)
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "orders_insert_customer"
  on public.orders for insert
  with check (user_id is null or auth.uid() = user_id or public.is_admin());

create policy "orders_admin_update_delete"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "orders_admin_delete"
  on public.orders for delete
  using (public.is_admin());

-- ORDER ITEMS
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

create policy "order_items_insert_own_or_admin"
  on public.order_items for insert
  with check (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id is null or o.user_id = auth.uid())
    )
  );

create policy "order_items_admin_all"
  on public.order_items for update
  using (public.is_admin())
  with check (public.is_admin());

-- PAYMENT SLIPS
create policy "slips_select_own_or_admin"
  on public.payment_slips for select
  using (
    public.is_admin()
    or user_id = auth.uid()
    or exists (
      select 1 from public.orders o
      where o.id = payment_slips.order_id and o.user_id = auth.uid()
    )
  );

create policy "slips_insert_customer"
  on public.payment_slips for insert
  with check (user_id is null or user_id = auth.uid() or public.is_admin());

create policy "slips_admin_update"
  on public.payment_slips for update
  using (public.is_admin())
  with check (public.is_admin());

-- SETTINGS (สาธารณะอ่านข้อมูลหน้าร้านและบัญชีโอนเงิน, แอดมินแก้ไขได้เท่านั้น)
create policy "settings_public_read"
  on public.settings for select
  using (true);

create policy "settings_admin_all"
  on public.settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-images',
    'product-images',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  ),
  (
    'product-files',
    'product-files',
    false,
    52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/zip']
  ),
  (
    'slips',
    'slips',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do nothing;

-- product-images: public read, admin write
create policy "storage_product_images_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "storage_product_images_admin_write"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "storage_product_images_admin_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());

create policy "storage_product_images_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- product-files: private, signed URL generated server-side, admin manages
create policy "storage_product_files_admin_all"
  on storage.objects for all
  using (bucket_id = 'product-files' and public.is_admin())
  with check (bucket_id = 'product-files' and public.is_admin());

-- slips: private, customer uploads under own folder or via server route, admin views all
create policy "storage_slips_auth_upload"
  on storage.objects for insert
  with check (bucket_id = 'slips' and (auth.uid() is not null or public.is_admin()));

create policy "storage_slips_owner_or_admin_read"
  on storage.objects for select
  using (
    bucket_id = 'slips'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  );
