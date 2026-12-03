import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi } from '@/lib/admin-auth';
import { verifySameOrigin, sanitizePlainText } from '@/lib/security';
import { getD1 } from '@/lib/cloudflare';
import { generateId } from '@/lib/auth-d1';
import { getArtists } from '@/lib/store-service';

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || /^https?:\/\//i.test(v) || v.startsWith('/') || v.startsWith('data:image/'),
    { message: 'URL ต้องขึ้นต้นด้วย https:// หรือ http://' }
  );

const socialLinkInputSchema = z.object({
  id: z.string().optional(),
  platform: z.string().trim().min(1).max(40).default('website'),
  label: z.string().trim().min(1, 'กรุณากรอกชื่อช่องทางโซเชียล').max(80),
  handle: z.string().trim().max(100).optional().default(''),
  url: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกลิงก์ URL')
    .refine((v) => /^https?:\/\//i.test(v), {
      message: 'ลิงก์โซเชียลต้องขึ้นต้นด้วย https:// หรือ http://',
    }),
  is_active: z.boolean().optional().default(true),
});

const artistFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อนักวาดหรือชื่อร้าน').max(120),
  role_title: z.string().trim().max(160).optional().default('นักวาดภาพประกอบ'),
  bio: z.string().trim().max(1000).optional().default(''),
  avatar_url: safeUrlSchema.optional().nullable().default(''),
  owner_type: z.enum(['artist', 'shop_owner']).default('artist'),
  is_active: z.boolean().optional().default(true),
  sort_order: z.number().int().optional().default(0),
  social_links: z.array(socialLinkInputSchema).optional().default([]),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const artists = await getArtists(true);
  return NextResponse.json({ artists });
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
    const parsed = artistFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลนักวาด/เจ้าของร้านไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const avatar =
      input.avatar_url ||
      (input.owner_type === 'artist' ? '/artworks/artist-rinne.svg' : '/artworks/owner-studio.svg');

    const id = generateId('art');
    const maxOrder = await db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS mx FROM artists')
      .first<{ mx: number }>();

    const statements = [
      db
        .prepare(
          `INSERT INTO artists (id, name, role_title, bio, avatar_url, owner_type, is_active, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          sanitizePlainText(input.name, 120),
          sanitizePlainText(input.role_title, 160),
          sanitizePlainText(input.bio, 1000),
          avatar,
          input.owner_type,
          input.is_active ? 1 : 0,
          input.sort_order || Number(maxOrder?.mx || 0) + 1
        ),
    ];

    for (let idx = 0; idx < input.social_links.length; idx++) {
      const s = input.social_links[idx];
      statements.push(
        db
          .prepare(
            `INSERT INTO social_links (id, artist_id, platform, label, handle, url, sort_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            generateId('sl'),
            id,
            sanitizePlainText(s.platform, 40),
            sanitizePlainText(s.label, 80),
            sanitizePlainText(s.handle, 100),
            s.url,
            idx + 1,
            s.is_active ? 1 : 0
          )
      );
    }

    await db.batch(statements);
    const artists = await getArtists(true);
    const created = artists.find((a) => a.id === id) ?? { id, ...input };
    return NextResponse.json({ artist: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการเพิ่มข้อมูล' }, { status: 500 });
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
    if (!id) {
      return NextResponse.json({ error: 'ไม่พบรหัสรายการที่ต้องการแก้ไข' }, { status: 400 });
    }

    const parsed = artistFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const statements = [
      db
        .prepare(
          `UPDATE artists
           SET name = ?, role_title = ?, bio = ?, avatar_url = COALESCE(NULLIF(?, ''), avatar_url),
               owner_type = ?, is_active = ?, sort_order = ?
           WHERE id = ?`
        )
        .bind(
          sanitizePlainText(input.name, 120),
          sanitizePlainText(input.role_title, 160),
          sanitizePlainText(input.bio, 1000),
          input.avatar_url || '',
          input.owner_type,
          input.is_active ? 1 : 0,
          input.sort_order,
          id
        ),
      db.prepare('DELETE FROM social_links WHERE artist_id = ?').bind(id),
    ];

    for (let sIdx = 0; sIdx < input.social_links.length; sIdx++) {
      const s = input.social_links[sIdx];
      statements.push(
        db
          .prepare(
            `INSERT INTO social_links (id, artist_id, platform, label, handle, url, sort_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            generateId('sl'),
            id,
            sanitizePlainText(s.platform, 40),
            sanitizePlainText(s.label, 80),
            sanitizePlainText(s.handle, 100),
            s.url,
            sIdx + 1,
            s.is_active ? 1 : 0
          )
      );
    }

    await db.batch(statements);
    const artists = await getArtists(true);
    const updated = artists.find((a) => a.id === id) ?? { id, ...input };
    return NextResponse.json({ artist: updated });
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการแก้ไขข้อมูล' }, { status: 500 });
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

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ไม่พบรหัสรายการที่ต้องการลบ' }, { status: 400 });
  }

  await db.batch([
    db.prepare('DELETE FROM social_links WHERE artist_id = ?').bind(id),
    db.prepare('DELETE FROM artists WHERE id = ?').bind(id),
  ]);
  return NextResponse.json({ ok: true });
}
