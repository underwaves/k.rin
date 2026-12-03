# ภูติดักฝัน (Phut Dak Fan) — Artist Goods & Preorder Studio Shop

เว็บไซต์ร้านขายสินค้าของนักวาดธีม **"ภูติดักฝัน"** (Dreamcatcher Spirit × Japanese Elegance) ภาษาไทยทั้งเว็บ ออกแบบ Mobile-first ระดับสตูดิโอ ครบทั้งฝั่งลูกค้า (พรีออเดอร์ / แจกฟรี / พร้อมส่ง) และหลังบ้านแอดมินเต็มรูปแบบ

## Tech Stack
- **Next.js 14** (App Router, TypeScript Strict)
- **Tailwind CSS** + Custom Design Tokens (`--mint-*`, `--emerald-*`, `--forest-*`, `--gold-glow`, `--blush`)
- **Framer Motion** (Splash intro, Hero multi-layer parallax, Butterflies, Hanging spider Easter egg, Stagger reveal, respects `prefers-reduced-motion`)
- **Supabase** (Auth, PostgreSQL + RLS, Private/Public Storage Buckets)
- **lucide-react** & **Zod** (Client + Server Validation)
- **100% Original SVG Artworks** — ไม่ใช้ภาพจากภายนอกที่ไม่มีสิทธิ์ ลวดลายและภาพสินค้าตัวอย่างทั้งหมดวาดเป็น SVG ต้นฉบับ

---

## 1. การติดตั้งและรันบนเครื่อง (Local Development)

```bash
# 1. ติดตั้งแพ็กเกจ
npm install

# 2. คัดลอกไฟล์ตัวแปรสภาพแวดล้อม
cp .env.example .env.local
```

> **โหมดทดลอง (Preview Mode):** หากยังไม่ได้ใส่คีย์ Supabase ใน `.env.local` เว็บไซต์จะทำงานด้วยข้อมูลตัวอย่าง 9 ชิ้นครบทั้ง 3 โซน × 3 ประเภท และสามารถทดลองเข้าสู่ระบบลูกค้า / แอดมิน และทดสอบตะกร้า + Checkout + หลังบ้านได้ทันที

```bash
# 3. รันเซิร์ฟเวอร์พัฒนา
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:3000`

---

## 2. ขั้นตอนตั้งค่า Supabase (Production / ใช้งานจริง)

1. สร้างโปรเจกต์ใหม่ที่ [Supabase Dashboard](https://supabase.com/dashboard)
2. ไปที่ **SQL Editor** แล้วรันสคริปต์ตามลำดับ:
   - รันไฟล์ [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) เพื่อสร้างครบทั้ง 12 ตาราง (`profiles`, `artists`, `social_links`, `categories`, `product_types`, `products`, `product_images`, `product_files`, `orders`, `order_items`, `payment_slips`, `settings`), Triggers, RLS Policies และ Storage Buckets (`product-images`, `product-files`, `slips`)
   - รันไฟล์ [`supabase/migrations/002_membership_security.sql`](./supabase/migrations/002_membership_security.sql) เพื่อเพิ่มระบบยืนยัน Email OTP, สถานะระงับบัญชี, ตาราง `admin_audit_logs` และอุดช่องโหว่ RLS ทั้งหมด
   - รันไฟล์ [`supabase/seed.sql`](./supabase/seed.sql) เพื่อเพิ่มข้อมูลตัวอย่างสินค้า 9 ชิ้น ข้อมูลนักวาด เจ้าของร้าน และตั้งค่าบัญชีโอนเงิน SCB `432-137751-6`
3. **เปิดใช้งานส่งรหัส OTP 6 หลักเข้าอีเมล (Supabase Auth):**
   - ไปที่ **Authentication > Providers > Email** → เปิด **Confirm email**
   - ไปที่ **Authentication > Email Templates > Confirm signup** (และ **Magic Link / Reset Password**) → คัดลอกเทมเพลตอีเมลภาษาไทยที่มี `{{ .Token }}` จากไฟล์ [`supabase/email-templates/confirm-signup-otp.html`](./supabase/email-templates/confirm-signup-otp.html) ไปวางแล้วกด Save
   - *(แนะนำสำหรับ Production)* เชื่อมต่อ **Custom SMTP** (เช่น Resend, Brevo, หรือ Gmail App Password) ที่ **Project Settings > Auth > SMTP Settings** เพื่อส่งอีเมล OTP ได้ไม่จำกัดจำนวนและไม่เข้าสแปม
4. ไปที่ **Project Settings > API** แล้วคัดลอกค่ามาใส่ใน `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-public-key>
   SUPABASE_SERVICE_ROLE_KEY=<service-role-secret-key>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. **ตั้งสิทธิ์แอดมินคนแรก:** สมัครสมาชิกผ่านหน้า `/register` จากนั้นรันคำสั่ง SQL นี้ใน Supabase SQL Editor:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin-email@example.com';
   ```
5. เข้าจัดการสินค้า, ออเดอร์, สลิป, เนื้อหาเว็บ และเลขบัญชีธนาคารได้ที่ `/admin`

---

## 3. การ Build และ Deploy (แนะนำ Vercel)

```bash
# ตรวจ TypeScript และ Build โปรดักชัน
npm run typecheck
npm run build
npm run start
```

### Deploy บน Cloudflare Workers (OpenNext)
โปรเจกต์ตั้งค่า [wrangler.jsonc](./wrangler.jsonc) และ [open-next.config.ts](./open-next.config.ts) พร้อมชื่อ Worker `suichou` เรียบร้อยแล้ว

```bash
# Build และ Deploy ขึ้น Cloudflare Workers
npm run cf:deploy

# ตั้งค่า Secrets ของ Supabase บน Cloudflare Workers (ห้ามใส่ใน wrangler.jsonc)
npx wrangler secret put NEXT_PUBLIC_SUPABASE_URL
npx wrangler secret put NEXT_PUBLIC_SUPABASE_ANON_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put NEXT_PUBLIC_SITE_URL
```

### Deploy บน Vercel
1. Push โค้ดขึ้น GitHub Repository
2. เชื่อมต่อโปรเจกต์ใน [Vercel](https://vercel.com)
3. เพิ่ม Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`)
4. กด **Deploy** แล้วเพิ่มโดเมนจริงใน Supabase **Authentication > URL Configuration > Redirect URLs**
