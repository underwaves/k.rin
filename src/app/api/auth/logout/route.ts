import { NextRequest, NextResponse } from 'next/server';
import { getD1 } from '@/lib/cloudflare';
import { verifySameOrigin } from '@/lib/security';
import { clearSessionCookie, getSessionUser, revokeCurrentSession } from '@/lib/auth-d1';

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }

  const db = await getD1();
  let scope = 'local';
  try {
    const body = (await request.json()) as { scope?: string };
    if (body?.scope === 'global') scope = 'global';
  } catch {
    // empty body is fine
  }

  if (db) {
    if (scope === 'global') {
      const user = await getSessionUser();
      if (user) {
        await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();
      }
    } else {
      await revokeCurrentSession(db);
    }
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
