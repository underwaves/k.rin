import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { verifySameOrigin } from '@/lib/security';
import { productTypeSchema } from '@/lib/validation';
import { getD1 } from '@/lib/cloudflare';
import { generateId } from '@/lib/auth-d1';
import { getProductTypes } from '@/lib/store-service';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const types = await getProductTypes(true);
  return NextResponse.json({ types });
}

function normalizeTypeSlug(rawSlug: unknown, rawName: unknown): string {
  const clean = (v: unknown) =>
    String(v || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '');
  return clean(rawSlug) || clean(rawName) || `type-${Date.now().toString(36)}`;
}

export async function POST(request: NextRequest) {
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
  const parsed = productTypeSchema.safeParse({
    ...body,
    slug: normalizeTypeSlug(body?.slug, body?.name_th),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'ข้อมูลประเภทสินค้าไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  try {
    const id = generateId('type');
    await db
      .prepare(
        `INSERT INTO product_types (id, slug, name_th, description_th, icon_name, is_digital, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        parsed.data.slug,
        parsed.data.name_th,
        parsed.data.description_th,
        parsed.data.icon_name,
        parsed.data.is_digital ? 1 : 0,
        parsed.data.sort_order,
        parsed.data.is_active ? 1 : 0
      )
      .run();
    return NextResponse.json({ type: { id, ...parsed.data } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Slug ประเภทสินค้านี้มีอยู่แล้ว' }, { status: 400 });
  }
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
  const id = String(body.id || '');
  if (!id) return NextResponse.json({ error: 'ไม่พบรหัสประเภทสินค้า' }, { status: 400 });

  const parsed = productTypeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'ข้อมูลประเภทสินค้าไม่ถูกต้อง' },
      { status: 400 }
    );
  }

  await db
    .prepare(
      `UPDATE product_types
       SET slug = ?, name_th = ?, description_th = ?, icon_name = ?, is_digital = ?, sort_order = ?, is_active = ?
       WHERE id = ?`
    )
    .bind(
      parsed.data.slug,
      parsed.data.name_th,
      parsed.data.description_th,
      parsed.data.icon_name,
      parsed.data.is_digital ? 1 : 0,
      parsed.data.sort_order,
      parsed.data.is_active ? 1 : 0,
      id
    )
    .run();

  return NextResponse.json({ type: { id, ...parsed.data } });
}

export async function DELETE(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ไม่พบรหัสประเภทสินค้า' }, { status: 400 });

  await db.prepare('DELETE FROM product_types WHERE id = ?').bind(id).run();
  return NextResponse.json({ ok: true });
}
