import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getD1 } from '@/lib/cloudflare';
import { checkRateLimit, getClientIp, sanitizePlainText, verifySameOrigin } from '@/lib/security';
import {
  attachSessionCookie,
  createD1Session,
  getSessionUser,
  hashPassword,
  mapUserRowToProfile,
  verifyPassword,
  writeAuditLog,
  type D1UserRow,
} from '@/lib/auth-d1';
import { shippingAddressSchema, strongPasswordSchema } from '@/lib/validation';

const profilePatchSchema = z.object({
  full_name: z.string().trim().min(2, 'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร').max(120).optional(),
  phone: z.string().trim().max(24).optional(),
  saved_addresses: z.array(shippingAddressSchema).max(10).optional(),
  current_password: z.string().max(128).optional(),
  new_password: strongPasswordSchema.optional(),
});

export async function PATCH(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 500 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลโปรไฟล์ไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    let newSessionToken: string | null = null;

    if (input.new_password) {
      const rl = checkRateLimit(`auth:pwchange:${getClientIp(request)}:${user.id}`, 6, 60_000);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: `ลองเปลี่ยนรหัสผ่านถี่เกินไป กรุณารออีก ${rl.retryAfterSec} วินาที` },
          { status: 429 }
        );
      }

      if (!input.current_password) {
        return NextResponse.json(
          { error: 'กรุณากรอกรหัสผ่านปัจจุบันเพื่อยืนยันตัวตนก่อนเปลี่ยนรหัสผ่านใหม่' },
          { status: 400 }
        );
      }

      const currentRow = await db
        .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
        .bind(user.id)
        .first<D1UserRow>();

      if (!currentRow) {
        return NextResponse.json({ error: 'ไม่พบบัญชีผู้ใช้งาน' }, { status: 404 });
      }

      const validCurrent = await verifyPassword(input.current_password, currentRow.password_hash);
      if (!validCurrent) {
        return NextResponse.json(
          { error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง' },
          { status: 401 }
        );
      }

      if (input.current_password === input.new_password) {
        return NextResponse.json(
          { error: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน' },
          { status: 400 }
        );
      }

      const nextHash = await hashPassword(input.new_password);
      await db.batch([
        db
          .prepare(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`)
          .bind(nextHash, user.id),
        db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
      ]);

      newSessionToken = await createD1Session(db, user.id, request);
      await writeAuditLog(db, user.id, user.email, 'user.password_change', 'user', user.id, {});
    }

    if (input.full_name !== undefined || input.phone !== undefined) {
      await db
        .prepare(
          `UPDATE users SET full_name = ?, phone = ?, updated_at = datetime('now') WHERE id = ?`
        )
        .bind(
          input.full_name !== undefined ? sanitizePlainText(input.full_name, 120) : user.full_name,
          input.phone !== undefined ? sanitizePlainText(input.phone, 24) : user.phone,
          user.id
        )
        .run();
    }

    if (input.saved_addresses !== undefined) {
      await db
        .prepare(`UPDATE users SET saved_addresses = ?, updated_at = datetime('now') WHERE id = ?`)
        .bind(JSON.stringify(input.saved_addresses), user.id)
        .run();
    }

    const updatedRow = await db
      .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
      .bind(user.id)
      .first<D1UserRow>();

    const response = NextResponse.json(
      {
        user: updatedRow ? mapUserRowToProfile(updatedRow) : user,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        },
      }
    );

    if (newSessionToken) {
      attachSessionCookie(response, newSessionToken);
    }

    return response;
  } catch {
    return NextResponse.json({ error: 'บันทึกข้อมูลโปรไฟล์ไม่สำเร็จ' }, { status: 500 });
  }
}
