import { getD1 } from '@/lib/cloudflare';
import { generateRandomToken, sha256Hex } from '@/lib/auth-d1';
import { formatPrice } from '@/lib/format';
import type { PaymentSettings, ShippingAddress, ZoneType } from '@/types/database';

async function getOrCreateSlipSigningSecret(): Promise<string> {
  const db = await getD1();
  if (!db) return 'suichou-ephemeral-fallback-secret';
  try {
    const existing = await db
      .prepare("SELECT value_json FROM settings WHERE key = '_internal_slip_secret' LIMIT 1")
      .first<{ value_json: string }>();
    if (existing?.value_json && existing.value_json.length >= 32) {
      return existing.value_json;
    }
    const generated = generateRandomToken(32);
    await db
      .prepare(
        `INSERT INTO settings (key, value_json, description, updated_at)
         VALUES ('_internal_slip_secret', ?, 'Internal HMAC secret for signed slip URLs', datetime('now'))
         ON CONFLICT(key) DO NOTHING`
      )
      .bind(generated)
      .run();
    return generated;
  } catch {
    return 'suichou-ephemeral-fallback-secret';
  }
}

export async function signSlipMediaUrl(
  origin: string,
  storagePath: string,
  ttlSeconds = 7 * 24 * 3600
): Promise<string> {
  const secret = await getOrCreateSlipSigningSecret();
  const cleanKey = storagePath.replace(/^\/+/, '').replace(/^api\/media\//, '');
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = await sha256Hex(`${secret}:${cleanKey}:${exp}`);
  return `${origin.replace(/\/+$/, '')}/api/media/${cleanKey}?exp=${exp}&sig=${sig}`;
}

export async function verifySlipMediaSignature(
  objectKey: string,
  expStr: string | null,
  sigStr: string | null
): Promise<boolean> {
  if (!expStr || !sigStr) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const secret = await getOrCreateSlipSigningSecret();
  const expected = await sha256Hex(`${secret}:${objectKey}:${exp}`);
  const actual = sigStr.trim().toLowerCase();
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }
  return diff === 0;
}

export interface OrderNotificationPayload {
  origin: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  isDigitalOnly: boolean;
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  note?: string;
  slipStoragePath?: string;
  items: Array<{
    title: string;
    variant?: string | null;
    quantity: number;
    unitPrice: number;
    zone: ZoneType;
  }>;
}

export async function sendOrderLineNotification(
  paymentSettings: PaymentSettings,
  order: OrderNotificationPayload,
  options?: { force?: boolean }
): Promise<{ ok: boolean; error?: string }> {
  const enabled = options?.force ? true : Boolean(paymentSettings.line_notify_enabled);
  const token = (paymentSettings.line_channel_access_token || '').trim();
  const targetId = (paymentSettings.line_target_id || '').trim();

  if (!enabled || !token) {
    return { ok: false, error: 'ยังไม่ได้เปิดใช้งานหรือยังไม่ได้กรอก LINE Channel Access Token' };
  }

  let signedSlipUrl: string | null = null;
  if (order.slipStoragePath) {
    if (order.slipStoragePath.startsWith('http://') || order.slipStoragePath.startsWith('https://')) {
      signedSlipUrl = order.slipStoragePath;
    } else if (order.slipStoragePath.startsWith('/images/') || order.slipStoragePath.startsWith('/artworks/')) {
      signedSlipUrl = `${order.origin.replace(/\/+$/, '')}${order.slipStoragePath}`;
    } else {
      signedSlipUrl = await signSlipMediaUrl(order.origin, order.slipStoragePath);
    }
  }

  const itemLines = order.items
    .map(
      (it) =>
        `• ${it.title}${it.variant ? ` (${it.variant})` : ''} × ${it.quantity} (${formatPrice(
          it.unitPrice * it.quantity,
          it.zone
        )})`
    )
    .join('\n');

  const addrLine = order.isDigitalOnly
    ? 'สินค้าดิจิทัลทั้งหมด (ดาวน์โหลดผ่านเว็บ ไม่ต้องจัดส่งพัสดุ)'
    : `${order.shippingAddress.address_line} ต.${order.shippingAddress.subdistrict} อ.${order.shippingAddress.district} จ.${order.shippingAddress.province} ${order.shippingAddress.postal_code}`;

  const textLines = [
    `🦋 มีคำสั่งซื้อใหม่! ร้าน Suichou`,
    `━━━━━━━━━━━━━━`,
    `เลขที่ออเดอร์: #${order.orderNumber}`,
    `ลูกค้า: ${order.customerName}${order.customerPhone ? ` (${order.customerPhone})` : ''}`,
    order.customerEmail ? `อีเมล: ${order.customerEmail}` : null,
    `━━━━━━━━━━━━━━`,
    `รายการสินค้า (${order.items.length} รายการ):`,
    itemLines,
    `━━━━━━━━━━━━━━`,
    `ยอดสินค้า: ${formatPrice(order.subtotal)}`,
    `ค่าจัดส่ง: ${order.shippingFee === 0 ? 'ฟรี' : formatPrice(order.shippingFee)}`,
    `ยอดสุทธิ: ${formatPrice(order.totalAmount)}`,
    `หลักฐานโอนเงิน: ${signedSlipUrl ? '✅ แนบสลิปแล้ว (ดูรูปสลิปด้านล่าง)' : 'ไม่มีสลิป (รายการฟรี)'}`,
    `การจัดส่ง: ${addrLine}`,
    order.note ? `หมายเหตุลูกค้า: ${order.note}` : null,
    signedSlipUrl ? `🔍 ลิงก์ดูรูปสลิป: ${signedSlipUrl}` : null,
    `🔗 จัดการออเดอร์: ${order.origin.replace(/\/+$/, '')}/admin/orders`,
  ]
    .filter(Boolean)
    .join('\n');

  const messages: Array<Record<string, unknown>> = [
    {
      type: 'text',
      text: textLines,
    },
  ];

  // Attach actual slip image message for LINE Messaging API (requires HTTPS image URL)
  if (
    signedSlipUrl &&
    signedSlipUrl.startsWith('https://') &&
    !signedSlipUrl.endsWith('.svg')
  ) {
    messages.push({
      type: 'image',
      originalContentUrl: signedSlipUrl,
      previewImageUrl: signedSlipUrl,
    });
  }

  try {
    const endpoint = targetId
      ? 'https://api.line.me/v2/bot/message/push'
      : 'https://api.line.me/v2/bot/message/broadcast';

    const payload = targetId ? { to: targetId, messages } : { messages };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return {
        ok: false,
        error: `LINE API ตอบกลับสถานะ ${res.status}: ${errBody.slice(0, 180) || 'ตรวจสอบ Channel Access Token / Target ID'}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ LINE Messaging API ได้',
    };
  }
}
