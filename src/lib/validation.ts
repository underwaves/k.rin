import { z } from 'zod';

export const strongPasswordSchema = z
  .string()
  .min(8, 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร')
  .max(128, 'รหัสผ่านยาวเกินไป')
  .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), {
    message: 'รหัสผ่านต้องมีทั้งตัวอักษรภาษาอังกฤษและตัวเลขผสมกัน',
  });

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'กรุณากรอกรหัส OTP ตัวเลข 6 หลักให้ครบถ้วน');

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร').max(120),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => v === '' || /^0\d{9}$/.test(v), {
      message: 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลักขึ้นต้นด้วย 0',
    }),
});

export const shippingAddressSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'กรุณากรอกชื่อ-นามสกุล อย่างน้อย 2 ตัวอักษร')
    .max(120, 'ชื่อ-นามสกุลยาวเกินไป'),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => /^0\d{9}$/.test(v), {
      message: 'กรุณากรอกเบอร์โทรศัพท์มือถือ 10 หลัก (ขึ้นต้นด้วย 0)',
    }),
  address_line: z
    .string()
    .trim()
    .min(4, 'กรุณากรอกบ้านเลขที่ / หมู่ / ซอย / ถนน')
    .max(300, 'ที่อยู่ยาวเกินไป'),
  subdistrict: z
    .string()
    .trim()
    .min(2, 'กรุณากรอกตำบล / แขวง')
    .max(100),
  district: z
    .string()
    .trim()
    .min(2, 'กรุณากรอกอำเภอ / เขต')
    .max(100),
  province: z
    .string()
    .trim()
    .min(2, 'กรุณากรอกจังหวัด')
    .max(100),
  postal_code: z
    .string()
    .trim()
    .refine((v) => /^\d{5}$/.test(v), {
      message: 'กรุณากรอกรหัสไปรษณีย์ 5 หลักให้ถูกต้อง',
    }),
});

export const createOrderSchema = z.object({
  customer_name: z.string().trim().max(120).optional().default(''),
  customer_email: z
    .string()
    .trim()
    .email('รูปแบบอีเมลไม่ถูกต้อง')
    .optional()
    .or(z.literal('')),
  customer_phone: z.string().trim().max(20).optional().default(''),
  shipping_address: shippingAddressSchema.optional().nullable(),
  note: z.string().trim().max(500).optional().default(''),
  slip_storage_path: z.string().trim().max(500).optional(),
  slip_preview_url: z.string().trim().max(2_000_000).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variant: z.string().optional(),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, 'ตะกร้าสินค้าว่างเปล่า'),
});

export const productFormSchema = z.object({
  title: z.string().trim().min(2, 'กรุณากรอกชื่อสินค้า').max(180),
  slug: z
    .string()
    .trim()
    .min(2, 'กรุณากรอก slug')
    .max(180)
    .regex(/^[a-z0-9-]+$/, 'Slug ใช้ได้เฉพาะตัวพิมพ์เล็ก a-z, ตัวเลข และขีดกลาง (-)'),
  subtitle: z.string().trim().max(240).optional().default(''),
  description: z.string().trim().max(4000).optional().default(''),
  zone: z.enum(['preorder', 'giveaway', 'sale']),
  product_type_id: z.string().nullable().optional(),
  price: z.number().min(0, 'ราคาต้องไม่ติดลบ'),
  stock: z.number().int().min(0, 'จำนวนสต็อกต้องไม่ติดลบ'),
  variants: z.array(z.string().trim().min(1)).optional().default([]),
  preorder_start: z.string().nullable().optional(),
  preorder_end: z.string().nullable().optional(),
  estimated_ship_date: z.string().trim().max(200).nullable().optional(),
  is_digital: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt_text: z.string().optional().default(''),
        sort_order: z.number().int().optional().default(0),
      })
    )
    .optional()
    .default([]),
});

export const productTypeSchema = z.object({
  name_th: z.string().trim().min(1, 'กรุณากรอกชื่อประเภทสินค้า').max(80),
  slug: z
    .string()
    .trim()
    .min(1, 'กรุณากรอก slug')
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug ใช้ได้เฉพาะ a-z, 0-9 และ -'),
  description_th: z.string().trim().max(300).optional().default(''),
  icon_name: z.string().trim().max(40).optional().default('sparkles'),
  is_digital: z.boolean().default(false),
  sort_order: z.number().int().optional().default(0),
  is_active: z.boolean().default(true),
});

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
];

export const ALLOWED_SLIP_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ALLOWED_DIGITAL_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'application/zip',
];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_SLIP_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_DIGITAL_BYTES = 50 * 1024 * 1024; // 50MB

export function validateUploadFile(
  file: { type: string; size: number; name: string },
  kind: 'product-images' | 'slips' | 'product-files'
): string | null {
  if (kind === 'slips') {
    if (!ALLOWED_SLIP_MIME_TYPES.includes(file.type)) {
      return 'รองรับเฉพาะไฟล์ภาพ JPG, PNG หรือ WebP สำหรับสลิปโอนเงิน';
    }
    if (file.size > MAX_SLIP_BYTES) {
      return 'ขนาดไฟล์สลิปต้องไม่เกิน 5 MB';
    }
  } else if (kind === 'product-images') {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
      return 'รองรับเฉพาะไฟล์ภาพ JPG, PNG, WebP หรือ SVG';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return 'ขนาดรูปภาพต้องไม่เกิน 5 MB';
    }
  } else {
    if (!ALLOWED_DIGITAL_MIME_TYPES.includes(file.type)) {
      return 'รองรับเฉพาะไฟล์ JPG, PNG, WebP, SVG, PDF หรือ ZIP';
    }
    if (file.size > MAX_DIGITAL_BYTES) {
      return 'ขนาดไฟล์ดิจิทัลต้องไม่เกิน 50 MB';
    }
  }
  return null;
}
