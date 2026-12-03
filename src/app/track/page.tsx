import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllSettings } from '@/lib/store-service';
import { TrackClient } from '@/components/sections/TrackClient';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ติดตามพัสดุ & เช็กสถานะออเดอร์',
  description:
    'ตรวจสอบสถานะคำสั่งซื้อและเลขพัสดุ (Tracking Number) ของร้าน Suichou พร้อมลิงก์เช็กสถานะสดกับบริษัทขนส่งโดยตรง',
};

export default async function TrackPage() {
  const settings = await getAllSettings();
  const shopName = settings.site_content.shop_name || 'Suichou';

  return (
    <PageTransition>
      <Suspense
        fallback={
          <div className="flex min-h-[55vh] items-center justify-center text-sm text-ink/65">
            กำลังโหลดระบบติดตามพัสดุ...
          </div>
        }
      >
        <TrackClient shopName={shopName} />
      </Suspense>
    </PageTransition>
  );
}
