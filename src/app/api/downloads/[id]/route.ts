import { NextRequest, NextResponse } from 'next/server';
import { getD1 } from '@/lib/cloudflare';
import { getSessionUser } from '@/lib/auth-d1';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: productId } = await params;
  const db = await getD1();

  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  const product = await db
    .prepare(
      'SELECT id, slug, zone, price, is_digital FROM products WHERE id = ? AND is_active = 1 LIMIT 1'
    )
    .bind(productId)
    .first<{ id: string; slug: string; zone: string; price: number; is_digital: number }>();

  if (!product || !product.is_digital) {
    return NextResponse.json({ error: 'ไม่พบสินค้าดิจิทัลที่ต้องการ' }, { status: 404 });
  }

  const isFreeGiveaway = product.zone === 'giveaway' && Number(product.price) === 0;
  const user = await getSessionUser();

  if (!isFreeGiveaway) {
    if (!user) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบก่อนดาวน์โหลดไฟล์ดิจิทัล' },
        { status: 401 }
      );
    }

    if (user.role !== 'admin') {
      const purchased = await db
        .prepare(
          `SELECT oi.id
           FROM order_items oi
           INNER JOIN orders o ON o.id = oi.order_id
           WHERE oi.product_id = ? AND o.user_id = ?
             AND o.status IN ('preparing', 'shipped', 'completed')
           LIMIT 1`
        )
        .bind(product.id, user.id)
        .first<{ id: string }>();

      if (!purchased) {
        return NextResponse.json(
          { error: 'กรุณาสั่งซื้อและรอการยืนยันสลิปก่อนดาวน์โหลดไฟล์นี้' },
          { status: 403 }
        );
      }
    }
  }

  const file = await db
    .prepare('SELECT file_name, storage_path FROM product_files WHERE product_id = ? LIMIT 1')
    .bind(product.id)
    .first<{ file_name: string; storage_path: string }>();

  if (!file) {
    return NextResponse.json({ error: 'ยังไม่มีไฟล์แนบสำหรับสินค้านี้' }, { status: 404 });
  }

  const url =
    file.storage_path.startsWith('/') || file.storage_path.startsWith('http')
      ? file.storage_path
      : `/api/media/${file.storage_path}`;

  return NextResponse.json({
    url,
    fileName: file.file_name,
  });
}
