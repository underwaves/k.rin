import { NextRequest, NextResponse } from 'next/server';
import { validateUploadFile } from '@/lib/validation';
import { checkRateLimit, getClientIp, verifySameOrigin } from '@/lib/security';
import { getR2 } from '@/lib/cloudflare';
import { getSessionUser } from '@/lib/auth-d1';
import { requireAdminApi } from '@/lib/admin-auth';

function verifyImageMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;
  if (mime === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (mime === 'image/webp') {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return true;
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'ไม่อนุญาตคำขอข้ามโดเมน' }, { status: 403 });
  }

  const rl = checkRateLimit(`upload:${getClientIp(request)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `อัปโหลดถี่เกินไป กรุณารออีก ${rl.retryAfterSec} วินาที` },
      { status: 429 }
    );
  }

  const r2 = await getR2();
  if (!r2) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อพื้นที่จัดเก็บ Cloudflare R2 ได้' }, { status: 503 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const bucket = String(formData.get('bucket') || 'slips') as
      | 'product-images'
      | 'product-files'
      | 'slips';

    if (!['product-images', 'product-files', 'slips'].includes(bucket)) {
      return NextResponse.json({ error: 'ปลายทางจัดเก็บไฟล์ไม่ถูกต้อง' }, { status: 400 });
    }

    if (bucket === 'product-images' || bucket === 'product-files') {
      const auth = await requireAdminApi();
      if (!auth.authorized) {
        return NextResponse.json({ error: auth.error }, { status: auth.status });
      }
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'ไม่พบไฟล์ที่ต้องการอัปโหลด' }, { status: 400 });
    }

    const validationErr = validateUploadFile(
      { type: file.type, size: file.size, name: file.name },
      bucket
    );
    if (validationErr) {
      return NextResponse.json({ error: validationErr }, { status: 400 });
    }

    const rawArrayBuffer = await file.arrayBuffer();
    const rawBytes = new Uint8Array(rawArrayBuffer);
    if (
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
      !verifyImageMagicBytes(rawBytes, file.type)
    ) {
      return NextResponse.json(
        { error: 'ไฟล์ภาพไม่ถูกต้องหรือนามสกุลไฟล์ไม่ตรงกับเนื้อหาไฟล์จริง' },
        { status: 400 }
      );
    }

    const safeExt = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'bin';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

    const sessionUser = await getSessionUser();
    const folder = sessionUser?.id || 'guest';
    const key = bucket === 'slips' ? `slips/${folder}/${fileName}` : `${bucket}/${fileName}`;

    await r2.put(key, rawBytes, {
      httpMetadata: {
        contentType: file.type,
        cacheControl:
          bucket === 'product-images'
            ? 'public, max-age=31536000, immutable'
            : 'private, max-age=300',
      },
      customMetadata: {
        originalName: file.name.slice(0, 120),
        uploadedBy: folder,
      },
    });

    const mediaUrl = `/api/media/${key}`;
    return NextResponse.json({
      path: key,
      publicUrl: bucket === 'product-images' ? mediaUrl : undefined,
      previewUrl: mediaUrl,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
    });
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดระหว่างอัปโหลดไฟล์' }, { status: 500 });
  }
}
