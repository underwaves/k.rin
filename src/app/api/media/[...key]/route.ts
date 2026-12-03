import { NextRequest, NextResponse } from 'next/server';
import { getR2 } from '@/lib/cloudflare';
import { getSessionUser } from '@/lib/auth-d1';
import { verifySlipMediaSignature } from '@/lib/line-notify';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const { key: segments } = await params;
  if (!segments || segments.length < 2) {
    return NextResponse.json({ error: 'ไม่พบไฟล์ที่ต้องการ' }, { status: 404 });
  }

  // Prevent path traversal
  if (segments.some((s) => !s || s === '.' || s === '..' || s.includes('\\'))) {
    return NextResponse.json({ error: 'เส้นทางไฟล์ไม่ถูกต้อง' }, { status: 400 });
  }

  const bucket = segments[0];
  const objectKey = segments.join('/');

  if (!['product-images', 'slips', 'product-files'].includes(bucket)) {
    return NextResponse.json({ error: 'ไม่อนุญาตให้เข้าถึงไฟล์นี้' }, { status: 403 });
  }

  // Access control for private buckets
  if (bucket === 'slips') {
    const searchParams = new URL(request.url).searchParams;
    const hasValidSig = await verifySlipMediaSignature(
      objectKey,
      searchParams.get('exp'),
      searchParams.get('sig')
    );
    if (!hasValidSig) {
      const user = await getSessionUser();
      const slipOwner = segments[1];
      const isAdmin = user?.role === 'admin' && !user.is_suspended;
      const isOwner = Boolean(user && slipOwner === user.id);
      if (!isAdmin && !isOwner) {
        return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึงสลิปนี้' }, { status: 403 });
      }
    }
  } else if (bucket === 'product-files') {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดาวน์โหลดไฟล์' }, { status: 401 });
    }
  }

  const r2 = await getR2();
  if (!r2) {
    return NextResponse.json({ error: 'ไม่พบพื้นที่จัดเก็บไฟล์ R2' }, { status: 404 });
  }

  const obj = await r2.get(objectKey);
  if (!obj) {
    return NextResponse.json({ error: 'ไม่พบไฟล์ในระบบจัดเก็บ' }, { status: 404 });
  }

  const headers = new Headers();
  headers.set('Content-Type', obj.httpMetadata?.contentType || 'application/octet-stream');
  headers.set(
    'Cache-Control',
    bucket === 'product-images'
      ? 'public, max-age=31536000, immutable'
      : 'private, no-store'
  );
  headers.set('X-Content-Type-Options', 'nosniff');
  if (bucket === 'product-files') {
    headers.set('Content-Disposition', 'attachment');
  }

  const bytes = await obj.arrayBuffer();
  return new NextResponse(bytes, { status: 200, headers });
}
