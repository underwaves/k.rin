import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { sanitizePlainText, verifySameOrigin } from '@/lib/security';
import { getD1 } from '@/lib/cloudflare';
import { generateId, writeAuditLog } from '@/lib/auth-d1';
import { getAllSettings, getArtists, getCategories } from '@/lib/store-service';
import type { AllSettings, Artist, Category } from '@/types/database';

function maskSecretToken(raw?: string): string {
  const clean = (raw || '').trim();
  if (!clean) return '';
  if (clean.length <= 8) return '••••••••';
  return `••••••••••••${clean.slice(-4)}`;
}

function withMaskedSecrets(settings: AllSettings): AllSettings {
  return {
    ...settings,
    payment: {
      ...settings.payment,
      line_channel_access_token: maskSecretToken(settings.payment.line_channel_access_token),
    },
  };
}

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const [settings, artists, categories] = await Promise.all([
    getAllSettings(),
    getArtists(true),
    getCategories(),
  ]);
  return NextResponse.json(
    { settings: withMaskedSecrets(settings), artists, categories },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      },
    }
  );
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

  try {
    const body = (await request.json()) as {
      settings?: Partial<AllSettings>;
      artists?: Artist[];
      categories?: Category[];
    };

    if (body.settings) {
      const current = await getAllSettings();
      const entries = Object.entries(body.settings) as unknown as [
        keyof AllSettings,
        Record<string, unknown>,
      ][];
      for (const [key, value] of entries) {
        if (!value) continue;
        const nextVal = { ...value };
        if (
          key === 'payment' &&
          typeof nextVal.line_channel_access_token === 'string' &&
          nextVal.line_channel_access_token.includes('••••')
        ) {
          nextVal.line_channel_access_token =
            current.payment.line_channel_access_token || '';
        }
        const merged = { ...(current[key] as unknown as Record<string, unknown>), ...nextVal };
        await db
          .prepare(
            `INSERT INTO settings (key, value_json, updated_at)
             VALUES (?, ?, datetime('now'))
             ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
          )
          .bind(key, JSON.stringify(merged))
          .run();
      }
    }

    if (body.categories && Array.isArray(body.categories)) {
      for (const cat of body.categories) {
        if (!cat.id) continue;
        await db
          .prepare(
            `UPDATE categories
             SET name_th = ?, subtitle_th = ?, description_th = ?, accent_color = ?
             WHERE id = ?`
          )
          .bind(
            sanitizePlainText(cat.name_th || '', 80),
            sanitizePlainText(cat.subtitle_th || '', 120),
            sanitizePlainText(cat.description_th || '', 400),
            sanitizePlainText(cat.accent_color || '#2FB584', 24),
            cat.id
          )
          .run();
      }
    }

    if (body.artists && Array.isArray(body.artists)) {
      for (const artist of body.artists) {
        await db
          .prepare(
            `UPDATE artists SET name = ?, role_title = ?, bio = ?, avatar_url = ? WHERE id = ?`
          )
          .bind(artist.name, artist.role_title, artist.bio, artist.avatar_url || null, artist.id)
          .run();

        if (artist.social_links) {
          const stmts = [
            db.prepare('DELETE FROM social_links WHERE artist_id = ?').bind(artist.id),
          ];
          for (let idx = 0; idx < artist.social_links.length; idx++) {
            const s = artist.social_links[idx];
            stmts.push(
              db
                .prepare(
                  `INSERT INTO social_links (id, artist_id, platform, label, handle, url, sort_order, is_active)
                   VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
                )
                .bind(
                  generateId('sl'),
                  artist.id,
                  s.platform || 'website',
                  s.label,
                  s.handle || '',
                  s.url,
                  idx + 1
                )
            );
          }
          await db.batch(stmts);
        }
      }
    }

    await writeAuditLog(db, auth.userId, auth.email, 'settings.update', 'settings', 'site', {});
    const [settings, artists, categories] = await Promise.all([
      getAllSettings(),
      getArtists(true),
      getCategories(),
    ]);
    return NextResponse.json(
      { settings: withMaskedSecrets(settings), artists, categories },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        },
      }
    );
  } catch {
    return NextResponse.json({ error: 'บันทึกการตั้งค่าไม่สำเร็จ' }, { status: 500 });
  }
}
