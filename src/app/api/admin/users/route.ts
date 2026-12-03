import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/admin-auth';
import { sanitizePlainText, verifySameOrigin } from '@/lib/security';
import { getD1 } from '@/lib/cloudflare';
import { hashPassword, mapUserRowToProfile, writeAuditLog, type D1UserRow } from '@/lib/auth-d1';
import { getAllUsersAdmin, getAuditLogsAdmin } from '@/lib/store-service';

import { strongPasswordSchema } from '@/lib/validation';

const manageUserSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['customer', 'admin']),
  is_suspended: z.boolean().optional(),
  email_verified: z.boolean().optional(),
  admin_note: z.string().max(500).optional(),
  new_password: z.string().max(128).optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [users, auditLogs] = await Promise.all([getAllUsersAdmin(), getAuditLogsAdmin(30)]);
  return NextResponse.json({ users, auditLogs });
}

export async function PATCH(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  const body = await request.json();
  const parsed = manageUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'ข้อมูลจัดการสมาชิกไม่ถูกต้อง' }, { status: 400 });
  }

  const { id, role, is_suspended, email_verified, admin_note, new_password } = parsed.data;
  const trimmedNewPassword = (new_password || '').trim();
  if (trimmedNewPassword) {
    const pwValid = strongPasswordSchema.safeParse(trimmedNewPassword);
    if (!pwValid.success) {
      return NextResponse.json(
        { error: pwValid.error.issues[0]?.message || 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษรและมีทั้งตัวอักษร+ตัวเลข' },
        { status: 400 }
      );
    }
  }

  if (id === auth.userId) {
    if (role !== 'admin') {
      return NextResponse.json(
        { error: 'ไม่สามารถลดสิทธิ์แอดมินของบัญชีตัวเองได้' },
        { status: 400 }
      );
    }
    if (is_suspended) {
      return NextResponse.json(
        { error: 'ไม่สามารถระงับการใช้งานบัญชีของตัวเองได้' },
        { status: 400 }
      );
    }
  }

  const existing = await db
    .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
    .bind(id)
    .first<D1UserRow>();

  if (!existing) {
    return NextResponse.json({ error: 'ไม่พบผู้ใช้ที่ต้องการแก้ไข' }, { status: 404 });
  }

  const nextSuspended = is_suspended !== undefined ? (is_suspended ? 1 : 0) : existing.is_suspended;
  const nextVerified = email_verified !== undefined ? (email_verified ? 1 : 0) : existing.email_verified;
  const nextNote = admin_note !== undefined ? sanitizePlainText(admin_note, 500) : existing.admin_note;
  const nextPasswordHash = trimmedNewPassword
    ? await hashPassword(trimmedNewPassword)
    : existing.password_hash;

  await db
    .prepare(
      `UPDATE users
       SET role = ?, is_suspended = ?, email_verified = ?, admin_note = ?, password_hash = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .bind(role, nextSuspended, nextVerified, nextNote, nextPasswordHash, id)
    .run();

  if (nextSuspended === 1 || Boolean(trimmedNewPassword)) {
    await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run();
  }

  const action =
    existing.is_suspended !== nextSuspended
      ? nextSuspended === 1
        ? 'user.suspend'
        : 'user.unsuspend'
      : existing.role !== role
        ? 'user.role_change'
        : trimmedNewPassword
          ? 'user.password_reset'
          : 'user.update';

  await writeAuditLog(db, auth.userId, auth.email, action, 'user', id, {
    target_email: existing.email,
    role,
    is_suspended: Boolean(nextSuspended),
    email_verified: Boolean(nextVerified),
  });

  const updated = await db
    .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
    .bind(id)
    .first<D1UserRow>();

  return NextResponse.json({ user: updated ? mapUserRowToProfile(updated) : null });
}
