import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { verifySameOrigin } from '@/lib/security';
import { getAllSettings } from '@/lib/store-service';
import { sendOrderLineNotification } from '@/lib/line-notify';

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'CSRF check failed' }, { status: 403 });
  }
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      line_channel_access_token?: string;
      line_target_id?: string;
    };
    const settings = await getAllSettings();
    const rawCandidate = (body.line_channel_access_token ?? '').trim();
    const token =
      !rawCandidate || rawCandidate.includes('••••')
        ? (settings.payment.line_channel_access_token ?? '').trim()
        : rawCandidate;
    const targetId = (
      body.line_target_id ??
      settings.payment.line_target_id ??
      ''
    ).trim();

    if (!token) {
      return NextResponse.json(
        { error: 'กรุณากรอก LINE Channel Access Token ก่อนกดทดสอบส่ง' },
        { status: 400 }
      );
    }

    const origin = new URL(request.url).origin;
    const res = await sendOrderLineNotification(
      {
        ...settings.payment,
        line_notify_enabled: true,
        line_channel_access_token: token,
        line_target_id: targetId,
      },
      {
        origin,
        orderNumber: 'SC-TEST-9999',
        customerName: 'ลูกค้าทดสอบระบบแจ้งเตือน',
        customerEmail: 'test@suichou.studio',
        customerPhone: '0891234567',
        isDigitalOnly: false,
        shippingAddress: {
          full_name: 'ลูกค้าทดสอบระบบแจ้งเตือน',
          phone: '0891234567',
          address_line: '88/9 ซอยอารีย์ 4',
          subdistrict: 'สามเสนใน',
          district: 'พญาไท',
          province: 'กรุงเทพมหานคร',
          postal_code: '10400',
        },
        subtotal: 390,
        shippingFee: 45,
        totalAmount: 435,
        note: 'ข้อความทดสอบระบบแจ้งเตือนออเดอร์ใหม่พร้อมรูปสลิปเข้า LINE',
        slipStoragePath: '/images/payment-qr.jpg',
        items: [
          {
            title: 'Standee อะคริลิก Suichou ใต้แสงจันทร์ (ตัวอย่างทดสอบ)',
            variant: 'รุ่นปกติ (15 ซม.)',
            quantity: 1,
            unitPrice: 390,
            zone: 'preorder',
          },
        ],
      },
      { force: true }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: res.error || 'ส่งแจ้งเตือนทดสอบไม่สำเร็จ' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'ส่งข้อความแจ้งเตือนและรูปสลิปตัวอย่างเข้า LINE เรียบร้อยแล้ว!',
    });
  } catch {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการทดสอบส่งแจ้งเตือน LINE' },
      { status: 500 }
    );
  }
}
