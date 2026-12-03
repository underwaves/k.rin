import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getD1 } from '@/lib/cloudflare';
import { checkRateLimit, getClientIp, verifySameOrigin } from '@/lib/security';
import {
  attachSessionCookie,
  createD1Session,
  mapUserRowToProfile,
  verifyPassword,
  type D1UserRow,
} from '@/lib/auth-d1';

const loginSchema = z.object({
  email: z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง').max(160),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน').max(128),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'คำขอไม่ผ่านการตรวจสอบความปลอดภัย (CSRF)' }, { status: 403 });
  }

  const rl = checkRateLimit(`auth:login:${getClientIp(request)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `ลองเข้าสู่ระบบถี่เกินไป กรุณารออีก ${rl.retryAfterSec} วินาที` },
      { status: 429 }
    );
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลเข้าสู่ระบบไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const userRow = await db
      .prepare('SELECT * FROM users WHERE email = ? LIMIT 1')
      .bind(email)
      .first<D1UserRow>();

    if (!userRow) {
      return NextResponse.json(
        { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, userRow.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' },
        { status: 401 }
      );
    }

    if (userRow.is_suspended) {
      return NextResponse.json(
        { error: 'บัญชีของคุณถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลร้าน' },
        { status: 403 }
      );
    }

    const rawToken = await createD1Session(db, userRow.id, request);
    const profile = mapUserRowToProfile({
      ...userRow,
      last_sign_in_at: new Date().toISOString(),
    });

    const response = NextResponse.json({ user: profile });
    attachSessionCookie(response, rawToken);
    return response;
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' }, { status: 500 });
  }
}
