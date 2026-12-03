import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getD1 } from '@/lib/cloudflare';
import { checkRateLimit, getClientIp, sanitizePlainText, verifySameOrigin } from '@/lib/security';
import {
  attachSessionCookie,
  createD1Session,
  generateId,
  hashPassword,
  mapUserRowToProfile,
  type D1UserRow,
} from '@/lib/auth-d1';

import { strongPasswordSchema } from '@/lib/validation';

const registerSchema = z.object({
  email: z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง').max(160),
  password: strongPasswordSchema,
  full_name: z.string().trim().min(2, 'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร').max(120),
  phone: z.string().trim().max(24).optional().default(''),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'คำขอไม่ผ่านการตรวจสอบความปลอดภัย (CSRF)' }, { status: 403 });
  }

  const rl = checkRateLimit(`auth:register:${getClientIp(request)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `ส่งคำขอสมัครสมาชิกถี่เกินไป กรุณารออีก ${rl.retryAfterSec} วินาที` },
      { status: 429 }
    );
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลสมัครสมาชิกไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db
      .prepare('SELECT id FROM users WHERE email = ? LIMIT 1')
      .bind(email)
      .first<{ id: string }>();

    if (existing) {
      return NextResponse.json(
        { error: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบหรือใช้อีเมลอื่น' },
        { status: 409 }
      );
    }

    const userId = generateId('usr');
    const passwordHash = await hashPassword(parsed.data.password);
    const fullName = sanitizePlainText(parsed.data.full_name, 120);
    const phone = sanitizePlainText(parsed.data.phone || '', 24);
    const nowIso = new Date().toISOString();

    await db
      .prepare(
        `INSERT INTO users (
           id, email, password_hash, full_name, phone, role,
           email_verified, is_suspended, saved_addresses,
           last_sign_in_at, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, 'customer', 1, 0, '[]', ?, ?, ?)`
      )
      .bind(userId, email, passwordHash, fullName, phone, nowIso, nowIso, nowIso)
      .run();

    const createdRow = await db
      .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
      .bind(userId)
      .first<D1UserRow>();

    const rawToken = await createD1Session(db, userId, request);
    const response = NextResponse.json(
      { user: createdRow ? mapUserRowToProfile(createdRow) : null },
      { status: 201 }
    );
    attachSessionCookie(response, rawToken);
    return response;
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' }, { status: 500 });
  }
}
