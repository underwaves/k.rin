import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/admin-auth';
import { verifySameOrigin, sanitizePlainText } from '@/lib/security';
import { getD1 } from '@/lib/cloudflare';
import { writeAuditLog } from '@/lib/auth-d1';
import { getAllOrdersAdmin } from '@/lib/store-service';

const updateOrderSchema = z.object({
  id: z.string().min(1),
  status: z.enum([
    'pending_payment',
    'verifying_slip',
    'preparing',
    'shipped',
    'completed',
    'cancelled',
  ]),
  tracking_number: z.string().max(120).nullable().optional(),
  shipping_carrier: z.string().max(80).nullable().optional(),
  admin_note: z.string().max(500).nullable().optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const orders = await getAllOrdersAdmin();
  return NextResponse.json({ orders });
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
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'ข้อมูลอัปเดตออเดอร์ไม่ถูกต้อง' }, { status: 400 });
  }

  const { id, status, tracking_number, shipping_carrier, admin_note } = parsed.data;
  const cleanTracking = tracking_number ? sanitizePlainText(tracking_number, 120) : null;
  const cleanCarrier = shipping_carrier ? sanitizePlainText(shipping_carrier, 80) : null;
  const cleanNote = admin_note ? sanitizePlainText(admin_note, 500) : null;

  await db
    .prepare(
      `UPDATE orders
       SET status = ?, tracking_number = ?, shipping_carrier = ?, admin_note = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .bind(status, cleanTracking, cleanCarrier, cleanNote, id)
    .run();

  await writeAuditLog(db, auth.userId, auth.email, 'order.update', 'order', id, {
    status,
    tracking_number: cleanTracking,
  });

  const orders = await getAllOrdersAdmin();
  const updated = orders.find((o) => o.id === id) ?? { id, status };
  return NextResponse.json({ order: updated });
}
