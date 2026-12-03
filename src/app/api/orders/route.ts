import { NextRequest, NextResponse } from 'next/server';
import { createOrderSchema } from '@/lib/validation';
import {
  checkRateLimit,
  getClientIp,
  sanitizePlainText,
  verifySameOrigin,
} from '@/lib/security';
import { getD1 } from '@/lib/cloudflare';
import { generateId, getSessionUser } from '@/lib/auth-d1';
import { getAllSettings } from '@/lib/store-service';
import { sendOrderLineNotification } from '@/lib/line-notify';
import type { Order, ZoneType } from '@/types/database';

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `SC-${y}${m}${d}-${rand}`;
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'คำขอไม่ผ่านการตรวจสอบความปลอดภัย (CSRF)' }, { status: 403 });
  }

  const rl = checkRateLimit(`orders:${getClientIp(request)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `ส่งคำขอถี่เกินไป กรุณารออีก ${rl.retryAfterSec} วินาที` },
      { status: 429 }
    );
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'ข้อมูลคำสั่งซื้อไม่ถูกต้อง' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const settings = await getAllSettings();
    const orderNumber = generateOrderNumber();

    const sessionUser = await getSessionUser();
    if (sessionUser?.is_suspended) {
      return NextResponse.json(
        { error: 'บัญชีของคุณถูกระงับการใช้งาน ไม่สามารถสั่งซื้อสินค้าได้' },
        { status: 403 }
      );
    }

    const productIds = Array.from(new Set(input.items.map((i) => i.productId)));
    const placeholders = productIds.map(() => '?').join(',');
    const [prodRes, imgRes] = await Promise.all([
      db
        .prepare(
          `SELECT id, title, zone, price, stock, is_digital, is_active
           FROM products WHERE id IN (${placeholders})`
        )
        .bind(...productIds)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          `SELECT product_id, url FROM product_images
           WHERE product_id IN (${placeholders})
           ORDER BY sort_order ASC`
        )
        .bind(...productIds)
        .all<{ product_id: string; url: string }>(),
    ]);

    const firstImgMap = new Map<string, string>();
    for (const img of imgRes.results) {
      if (!firstImgMap.has(img.product_id)) firstImgMap.set(img.product_id, img.url);
    }
    const productMap = new Map(prodRes.results.map((p) => [String(p.id), p]));

    const verifiedItems: Array<{
      productId: string;
      title: string;
      image: string | null;
      zone: ZoneType;
      variant: string | null;
      quantity: number;
      unitPrice: number;
      isDigital: boolean;
    }> = [];

    for (const reqItem of input.items) {
      const dbProduct = productMap.get(reqItem.productId);
      if (!dbProduct || !dbProduct.is_active) {
        return NextResponse.json(
          { error: `ไม่พบสินค้ารหัส "${reqItem.productId}" หรือสินค้าปิดการขายแล้ว` },
          { status: 400 }
        );
      }
      const isDigital = Boolean(dbProduct.is_digital);
      const stock = Number(dbProduct.stock || 0);
      if (!isDigital && stock < reqItem.quantity) {
        return NextResponse.json(
          { error: `สินค้า "${String(dbProduct.title)}" เหลือสต็อกไม่เพียงพอ (${stock} ชิ้น)` },
          { status: 400 }
        );
      }
      const zone = String(dbProduct.zone) as ZoneType;
      verifiedItems.push({
        productId: String(dbProduct.id),
        title: String(dbProduct.title),
        image: firstImgMap.get(String(dbProduct.id)) || null,
        zone,
        variant: reqItem.variant || null,
        quantity: reqItem.quantity,
        unitPrice: zone === 'giveaway' ? 0 : Number(dbProduct.price || 0),
        isDigital,
      });
    }

    const hasPhysical = verifiedItems.some((i) => !i.isDigital);
    if (hasPhysical && !input.shipping_address) {
      return NextResponse.json(
        { error: 'กรุณากรอกที่อยู่จัดส่งสำหรับสินค้าที่ต้องจัดส่งพัสดุ' },
        { status: 400 }
      );
    }

    const subtotal = verifiedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shippingFee = !hasPhysical
      ? 0
      : subtotal >= settings.payment.free_shipping_threshold && subtotal > 0
        ? 0
        : settings.payment.shipping_fee;
    const totalAmount = subtotal + shippingFee;
    const initialStatus: Order['status'] =
      totalAmount === 0
        ? 'preparing'
        : input.slip_storage_path
          ? 'verifying_slip'
          : 'pending_payment';

    const orderId = generateId('ord');
    const nowIso = new Date().toISOString();
    const fallbackName =
      input.customer_name ||
      sessionUser?.full_name ||
      sessionUser?.email?.split('@')[0] ||
      'ลูกค้าดิจิทัล';
    const customerName = sanitizePlainText(
      hasPhysical && input.shipping_address ? input.shipping_address.full_name : fallbackName,
      120
    );
    const customerEmail = sanitizePlainText(input.customer_email || sessionUser?.email || '', 160);
    const customerPhone = sanitizePlainText(
      hasPhysical && input.shipping_address
        ? input.shipping_address.phone
        : input.customer_phone || sessionUser?.phone || '',
      20
    );
    const shippingAddrPayload =
      hasPhysical && input.shipping_address
        ? input.shipping_address
        : {
            full_name: customerName,
            phone: customerPhone,
            address_line: 'สินค้าดิจิทัล (ดาวน์โหลดผ่านเว็บไซต์ ไม่ต้องจัดส่งพัสดุ)',
            subdistrict: '',
            district: '',
            province: '',
            postal_code: '',
          };
    const note = sanitizePlainText(input.note || '', 500);

    const statements = [
      db
        .prepare(
          `INSERT INTO orders (
             id, order_number, user_id, customer_name, customer_email, customer_phone,
             shipping_address_json, status, subtotal, shipping_fee, total_amount, note,
             created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          orderId,
          orderNumber,
          sessionUser?.id ?? null,
          customerName,
          customerEmail,
          customerPhone,
          JSON.stringify(shippingAddrPayload),
          initialStatus,
          subtotal,
          shippingFee,
          totalAmount,
          note,
          nowIso,
          nowIso
        ),
    ];

    for (const item of verifiedItems) {
      statements.push(
        db
          .prepare(
            `INSERT INTO order_items (
               id, order_id, product_id, product_title, product_image, zone,
               variant_label, quantity, unit_price, is_digital
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            generateId('oi'),
            orderId,
            item.productId,
            item.title,
            item.image,
            item.zone,
            item.variant,
            item.quantity,
            item.unitPrice,
            item.isDigital ? 1 : 0
          )
      );

      if (!item.isDigital) {
        statements.push(
          db
            .prepare(
              `UPDATE products SET stock = MAX(0, stock - ?), updated_at = datetime('now') WHERE id = ?`
            )
            .bind(item.quantity, item.productId)
        );
      }
    }

    if (input.slip_storage_path) {
      statements.push(
        db
          .prepare(
            `INSERT INTO payment_slips (
               id, order_id, user_id, storage_path, transferred_amount, transferred_at, created_at
             ) VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            generateId('slip'),
            orderId,
            sessionUser?.id ?? null,
            input.slip_storage_path,
            totalAmount,
            nowIso,
            nowIso
          )
      );
    }

    await db.batch(statements);

    // Send LINE notification with order summary & signed slip image if enabled
    if (settings.payment.line_notify_enabled && settings.payment.line_channel_access_token) {
      const origin = new URL(request.url).origin;
      await sendOrderLineNotification(settings.payment, {
        origin,
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        isDigitalOnly: !hasPhysical,
        shippingAddress: shippingAddrPayload,
        subtotal,
        shippingFee,
        totalAmount,
        note,
        slipStoragePath: input.slip_storage_path,
        items: verifiedItems.map((it) => ({
          title: it.title,
          variant: it.variant,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          zone: it.zone,
        })),
      }).catch(() => {
        // Non-blocking: order creation must still succeed even if LINE API fails
      });
    }

    return NextResponse.json(
      {
        order: {
          id: orderId,
          order_number: orderNumber,
          status: initialStatus,
          subtotal,
          shipping_fee: shippingFee,
          total_amount: totalAmount,
          created_at: nowIso,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างคำสั่งซื้อ' }, { status: 500 });
  }
}
