import { NextResponse } from 'next/server';
import { getD1 } from '@/lib/cloudflare';
import { getSessionUser } from '@/lib/auth-d1';

export async function GET() {
  const db = await getD1();
  if (!db) {
    return NextResponse.json({ user: null, provider: 'fallback' });
  }
  const user = await getSessionUser();
  return NextResponse.json(
    { user, provider: 'cloudflare-d1' },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      },
    }
  );
}
