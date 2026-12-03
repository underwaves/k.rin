import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { verifySameOrigin } from '@/lib/security';
import { productFormSchema } from '@/lib/validation';
import { getD1 } from '@/lib/cloudflare';
import { generateId, writeAuditLog } from '@/lib/auth-d1';
import { getProducts } from '@/lib/store-service';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const products = await getProducts({ includeInactive: true });
  return NextResponse.json({ products });
}

function normalizeOrGenerateSlug(rawSlug: unknown, rawTitle: unknown): string {
  const clean = (val: unknown) =>
    String(val || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '');

  const fromSlug = clean(rawSlug);
  if (fromSlug.length >= 2) return fromSlug;
  const fromTitle = clean(rawTitle);
  if (fromTitle.length >= 2) return fromTitle;
  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const normalizedBody = {
      ...body,
      slug: normalizeOrGenerateSlug(body?.slug, body?.title),
    };
    const parsed = productFormSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลสินค้าไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const digitalFile = body.digitalFile as
      | { file_name: string; storage_path: string; file_size: number; mime_type: string }
      | undefined;

    const id = generateId('prod');
    const nowIso = new Date().toISOString();
    const maxOrder = await db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS mx FROM products')
      .first<{ mx: number }>();

    const statements = [
      db
        .prepare(
          `INSERT INTO products (
             id, slug, title, subtitle, description, zone, product_type_id, price, stock,
             variants_json, preorder_start, preorder_end, estimated_ship_date,
             is_digital, is_featured, is_active, sort_order, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          input.slug,
          input.title,
          input.subtitle,
          input.description,
          input.zone,
          input.product_type_id || null,
          input.zone === 'giveaway' ? 0 : input.price,
          input.stock,
          JSON.stringify(input.variants),
          input.preorder_start || null,
          input.preorder_end || null,
          input.estimated_ship_date || null,
          input.is_digital ? 1 : 0,
          input.is_featured ? 1 : 0,
          input.is_active ? 1 : 0,
          Number(maxOrder?.mx || 0) + 1,
          nowIso,
          nowIso
        ),
    ];

    const imagesToInsert =
      input.images.length > 0
        ? input.images
        : [{ url: '/artworks/prod-preorder-standee.svg', alt_text: input.title, sort_order: 0 }];

    for (let idx = 0; idx < imagesToInsert.length; idx++) {
      const img = imagesToInsert[idx];
      statements.push(
        db
          .prepare(
            `INSERT INTO product_images (id, product_id, url, alt_text, sort_order)
             VALUES (?, ?, ?, ?, ?)`
          )
          .bind(generateId('img'), id, img.url, img.alt_text || input.title, idx)
      );
    }

    if (digitalFile) {
      statements.push(
        db
          .prepare(
            `INSERT INTO product_files (id, product_id, file_name, storage_path, file_size, mime_type)
             VALUES (?, ?, ?, ?, ?, ?)`
          )
          .bind(
            generateId('file'),
            id,
            digitalFile.file_name,
            digitalFile.storage_path,
            digitalFile.file_size || 0,
            digitalFile.mime_type || 'application/octet-stream'
          )
      );
    }

    await db.batch(statements);
    await writeAuditLog(db, auth.userId, auth.email, 'product.create', 'product', id, {
      title: input.title,
      zone: input.zone,
    });

    const all = await getProducts({ includeInactive: true });
    const created = all.find((p) => p.id === id) ?? { id, ...input };
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error && err.message.includes('UNIQUE')
        ? 'Slug สินค้านี้ถูกใช้งานแล้ว กรุณาเปลี่ยน Slug ใหม่'
        : 'เกิดข้อผิดพลาดในการเพิ่มสินค้า';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || '');
    if (!id) return NextResponse.json({ error: 'ไม่พบรหัสสินค้า' }, { status: 400 });

    const normalizedBody = {
      ...body,
      slug: normalizeOrGenerateSlug(body?.slug, body?.title),
    };
    const parsed = productFormSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลสินค้าไม่ถูกต้อง' },
        { status: 400 }
      );
    }
    const input = parsed.data;
    const digitalFile = body.digitalFile as
      | { file_name: string; storage_path: string; file_size: number; mime_type: string }
      | null
      | undefined;

    const statements = [
      db
        .prepare(
          `UPDATE products SET
             slug = ?, title = ?, subtitle = ?, description = ?, zone = ?,
             product_type_id = ?, price = ?, stock = ?, variants_json = ?,
             preorder_start = ?, preorder_end = ?, estimated_ship_date = ?,
             is_digital = ?, is_featured = ?, is_active = ?, updated_at = datetime('now')
           WHERE id = ?`
        )
        .bind(
          input.slug,
          input.title,
          input.subtitle,
          input.description,
          input.zone,
          input.product_type_id || null,
          input.zone === 'giveaway' ? 0 : input.price,
          input.stock,
          JSON.stringify(input.variants),
          input.preorder_start || null,
          input.preorder_end || null,
          input.estimated_ship_date || null,
          input.is_digital ? 1 : 0,
          input.is_featured ? 1 : 0,
          input.is_active ? 1 : 0,
          id
        ),
      db.prepare('DELETE FROM product_images WHERE product_id = ?').bind(id),
    ];

    for (let idx = 0; idx < input.images.length; idx++) {
      const img = input.images[idx];
      statements.push(
        db
          .prepare(
            `INSERT INTO product_images (id, product_id, url, alt_text, sort_order)
             VALUES (?, ?, ?, ?, ?)`
          )
          .bind(generateId('img'), id, img.url, img.alt_text || input.title, idx)
      );
    }

    if (digitalFile === null) {
      statements.push(db.prepare('DELETE FROM product_files WHERE product_id = ?').bind(id));
    } else if (digitalFile) {
      statements.push(db.prepare('DELETE FROM product_files WHERE product_id = ?').bind(id));
      statements.push(
        db
          .prepare(
            `INSERT INTO product_files (id, product_id, file_name, storage_path, file_size, mime_type)
             VALUES (?, ?, ?, ?, ?, ?)`
          )
          .bind(
            generateId('file'),
            id,
            digitalFile.file_name,
            digitalFile.storage_path,
            digitalFile.file_size || 0,
            digitalFile.mime_type || 'application/octet-stream'
          )
      );
    }

    await db.batch(statements);
    await writeAuditLog(db, auth.userId, auth.email, 'product.update', 'product', id, {
      title: input.title,
    });

    const all = await getProducts({ includeInactive: true });
    const updated = all.find((p) => p.id === id) ?? { id, ...input };
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการแก้ไขสินค้า' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ไม่พบรหัสสินค้า' }, { status: 400 });

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  await db.batch([
    db.prepare('DELETE FROM product_images WHERE product_id = ?').bind(id),
    db.prepare('DELETE FROM product_files WHERE product_id = ?').bind(id),
    db.prepare('DELETE FROM products WHERE id = ?').bind(id),
  ]);
  await writeAuditLog(db, auth.userId, auth.email, 'product.delete', 'product', id, {});
  return NextResponse.json({ ok: true });
}
