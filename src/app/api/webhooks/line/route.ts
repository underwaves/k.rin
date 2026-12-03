import { NextRequest, NextResponse } from 'next/server';
import { getD1 } from '@/lib/cloudflare';
import { getAllSettings } from '@/lib/store-service';

interface LineWebhookEvent {
  type?: string;
  replyToken?: string;
  source?: {
    type?: 'user' | 'group' | 'room';
    userId?: string;
    groupId?: string;
    roomId?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      events?: LineWebhookEvent[];
    };
    const events = body.events || [];
    if (events.length === 0) {
      return NextResponse.json({ ok: true });
    }

    const db = await getD1();
    const settings = await getAllSettings();
    const token = (settings.payment.line_channel_access_token || '').trim();

    for (const ev of events) {
      const src = ev.source;
      const detectedId = src?.groupId || src?.roomId || src?.userId;
      if (!detectedId) continue;

      // Save detected target ID if none is configured yet
      if (db && !settings.payment.line_target_id) {
        const updatedPayment = {
          ...settings.payment,
          line_target_id: detectedId,
        };
        await db
          .prepare(
            `INSERT INTO settings (key, value_json, updated_at)
             VALUES ('payment', ?, datetime('now'))
             ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
          )
          .bind(JSON.stringify(updatedPayment))
          .run();
      }

      // Reply with the detected User ID / Group ID so the shop owner can see it in LINE chat
      if (token && ev.replyToken && ev.type === 'message') {
        await fetch('https://api.line.me/v2/bot/message/reply', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            replyToken: ev.replyToken,
            messages: [
              {
                type: 'text',
                text: `🦋 เชื่อมต่อบอทแจ้งเตือนออเดอร์ร้าน Suichou แล้ว!\nรหัสแชทผู้รับแจ้งเตือน (Target ID): ${detectedId}`,
              },
            ],
          }),
        }).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
