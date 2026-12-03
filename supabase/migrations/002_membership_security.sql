-- ============================================================================
-- Migration 002: Complete Membership System, Email OTP Sync & Security Hardening
-- ============================================================================

-- 1. เพิ่มฟิลด์สถานะสมาชิกและความปลอดภัยในตาราง profiles
alter table public.profiles
  add column if not exists email_verified boolean not null default false,
  add column if not exists is_suspended boolean not null default false,
  add column if not exists last_sign_in_at timestamptz,
  add column if not exists admin_note text not null default '';

-- 2. ตารางบันทึกประวัติการจัดการความปลอดภัย (Admin Audit Logs)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text not null default '',
  action text not null,
  target_type text not null,
  target_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_logs_created
  on public.admin_audit_logs(created_at desc);

alter table public.admin_audit_logs enable row level security;

drop policy if exists "audit_logs_admin_only" on public.admin_audit_logs;
create policy "audit_logs_admin_only"
  on public.admin_audit_logs for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. อัปเดต helper is_admin() ให้ตรวจว่าไม่ถูกระงับบัญชีด้วย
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
      and is_suspended = false
  );
$$;

-- 4. ซิงก์สถานะยืนยันอีเมล (OTP) และเวลาเข้าสู่ระบบล่าสุดจาก auth.users อัตโนมัติ
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role, email_verified, last_sign_in_at)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'customer',
    new.email_confirmed_at is not null,
    new.last_sign_in_at
  )
  on conflict (id) do update set
    email = excluded.email,
    email_verified = excluded.email_verified,
    last_sign_in_at = coalesce(excluded.last_sign_in_at, public.profiles.last_sign_in_at);
  return new;
end;
$$;

create or replace function public.handle_auth_user_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set
    email = coalesce(new.email, email),
    email_verified = (new.email_confirmed_at is not null),
    last_sign_in_at = coalesce(new.last_sign_in_at, last_sign_in_at)
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, email_confirmed_at, last_sign_in_at on auth.users
  for each row execute function public.handle_auth_user_updated();

-- 5. ป้องกันลูกค้าแก้ไข role, is_suspended, email_verified หรือ admin_note ของตัวเอง
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'ไม่อนุญาตให้เปลี่ยนสิทธิ์ผู้ใช้งานด้วยตนเอง';
    end if;
    if new.is_suspended is distinct from old.is_suspended then
      raise exception 'ไม่อนุญาตให้เปลี่ยนสถานะระงับบัญชีด้วยตนเอง';
    end if;
    if new.email_verified is distinct from old.email_verified then
      raise exception 'ไม่อนุญาตให้เปลี่ยนสถานะยืนยันอีเมลด้วยตนเอง';
    end if;
    if new.admin_note is distinct from old.admin_note then
      raise exception 'ไม่อนุญาตให้แก้ไขบันทึกผู้ดูแลด้วยตนเอง';
    end if;
  end if;
  return new;
end;
$$;

-- 6. อุดช่องโหว่ RLS ตาราง orders / order_items / payment_slips / storage.slips
-- ป้องกันลูกค้ายิง insert ตรงเข้า PostgREST ด้วยสถานะ completed หรือยอด 0 (สร้างออเดอร์ผ่าน Server API /api/orders เท่านั้น)
drop policy if exists "orders_insert_customer" on public.orders;
create policy "orders_insert_admin_only"
  on public.orders for insert
  with check (public.is_admin());

drop policy if exists "order_items_insert_own_or_admin" on public.order_items;
create policy "order_items_insert_admin_only"
  on public.order_items for insert
  with check (public.is_admin());

drop policy if exists "slips_insert_customer" on public.payment_slips;
create policy "slips_insert_admin_only"
  on public.payment_slips for insert
  with check (public.is_admin());

-- จำกัดการอัปโหลดสลิปตรงเข้า Storage ให้เฉพาะโฟลเดอร์ของตัวเอง
drop policy if exists "storage_slips_auth_upload" on storage.objects;
create policy "storage_slips_owner_or_admin_upload"
  on storage.objects for insert
  with check (
    bucket_id = 'slips'
    and (
      public.is_admin()
      or (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text)
    )
  );
