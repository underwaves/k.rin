import { NextRequest, NextResponse } from 'next/server';
import { getD1 } from '@/lib/cloudflare';
import { checkRateLimit, getClientIp } from '@/lib/security';
import type { OrderStatus, ZoneType } from '@/types/database';

function maskName(name: string): string {
  const clean = (name || '').trim();
  if (!clean) return 'ลูกค้า Suichou';
  const parts = clean.split(/\s+/);
  const first = parts[0];
  if (first.length <= 2) return `${first}***`;
  return `${first.slice(0, Math.min(4, first.length))}***${parts.length > 1 ? ` ${parts[parts.length - 1].slice(0, 1)}***` : ''}`;
}

function maskPhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 7) return '-';
  return `${digits.slice(0, 3)}-***-${digits.slice(-4)}`;
}

export interface TrackedOrderResult {
  id: string;
  order_number: string;
  status: OrderStatus;
  customer_name_masked: string;
  customer_phone_masked: string;
  province: string;
  postal_code: string;
  is_digital_only: boolean;
  subtotal: number;
  shipping_fee: number;
  total_amount: number;
  tracking_number: string | null;
  shipping_carrier: string | null;
  created_at: string;
  updated_at: string | null;
  items: Array<{
    id: string;
    product_title: string;
    product_image: string | null;
    zone: ZoneType;
    variant_label: string | null;
    quantity: number;
    unit_price: number;
    is_digital: boolean;
  }>;
}

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(`track:${getClientIp(request)}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `ค้นหาถี่เกินไป กรุณารออีก ${rl.retryAfterSec} วินาที` },
      { status: 429 }
    );
  }

  const rawQuery = (new URL(request.url).searchParams.get('q') || '').trim();
  if (!rawQuery || rawQuery.length < 3) {
    return NextResponse.json(
      { error: 'กรุณากรอกเลขพัสดุ หมายเลขออเดอร์ หรือเบอร์โทรศัพท์อย่างน้อย 3 ตัวอักษร' },
      { status: 400 }
    );
  }

  const db = await getD1();
  if (!db) {
    return NextResponse.json(
      { error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้' },
      { status: 503 }
    );
  }

  try {
    const qUpper = rawQuery.toUpperCase();
    const digitsOnly = rawQuery.replace(/[\s-]/g, '');
    const isPhoneQuery = /^0\d{8,9}$/.test(digitsOnly);

    let orderRows: Record<string, unknown>[] = [];
    if (isPhoneQuery) {
      const res = await db
        .prepare(
          `SELECT * FROM orders
           WHERE REPLACE(REPLACE(customer_phone, '-', ''), ' ', '') = ?
           ORDER BY created_at DESC LIMIT 10`
        )
        .bind(digitsOnly)
        .all<Record<string, unknown>>();
      orderRows = res.results;
    } else {
      const res = await db
        .prepare(
          `SELECT * FROM orders
           WHERE UPPER(order_number) = ?
              OR UPPER(COALESCE(tracking_number, '')) = ?
              OR UPPER(order_number) LIKE ?
              OR UPPER(COALESCE(tracking_number, '')) LIKE ?
           ORDER BY created_at DESC LIMIT 10`
        )
        .bind(qUpper, qUpper, `%${qUpper}%`, `%${qUpper}%`)
        .all<Record<string, unknown>>();
      orderRows = res.results;
    }

    if (orderRows.length === 0) {
      return NextResponse.json({ orders: [] });
    }

    const orderIds = orderRows.map((o) => String(o.id));
    const placeholders = orderIds.map(() => '?').join(',');
    const itemsRes = await db
      .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders})`)
      .bind(...orderIds)
      .all<Record<string, unknown>>();

    const itemsByOrder = new Map<string, TrackedOrderResult['items']>();
    for (const it of itemsRes.results) {
      const oid = String(it.order_id);
      const list = itemsByOrder.get(oid) || [];
      list.push({
        id: String(it.id),
        product_title: String(it.product_title),
        product_image: it.product_image ? String(it.product_image) : null,
        zone: String(it.zone) as ZoneType,
        variant_label: it.variant_label ? String(it.variant_label) : null,
        quantity: Number(it.quantity || 1),
        unit_price: Number(it.unit_price || 0),
        is_digital: Boolean(it.is_digital),
      });
      itemsByOrder.set(oid, list);
    }

    const orders: TrackedOrderResult[] = orderRows.map((r) => {
      const id = String(r.id);
      let addr: { province?: string; postal_code?: string; full_name?: string; phone?: string } = {};
      try {
        addr = JSON.parse(String(r.shipping_address_json || '{}'));
      } catch {
        addr = {};
      }
      const items = itemsByOrder.get(id) || [];
      const isDigitalOnly = items.length > 0 && items.every((i) => i.is_digital);

      return {
        id,
        order_number: String(r.order_number),
        status: String(r.status) as OrderStatus,
        customer_name_masked: maskName(String(r.customer_name || addr.full_name || '')),
        customer_phone_masked: maskPhone(String(r.customer_phone || addr.phone || '')),
        province: String(addr.province || ''),
        postal_code: String(addr.postal_code || ''),
        is_digital_only: isDigitalOnly,
        subtotal: Number(r.subtotal || 0),
        shipping_fee: Number(r.shipping_fee || 0),
        total_amount: Number(r.total_amount || 0),
        tracking_number: r.tracking_number ? String(r.tracking_number) : null,
        shipping_carrier: r.shipping_carrier ? String(r.shipping_carrier) : null,
        created_at: String(r.created_at || ''),
        updated_at: r.updated_at ? String(r.updated_at) : null,
        items,
      };
    });

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการค้นหาข้อมูลพัสดุ' },
      { status: 500 }
    );
  }
}
