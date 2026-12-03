import type { Metadata } from 'next';
import { getOrdersForUser, getProducts } from '@/lib/store-service';
import { getSessionUser } from '@/lib/auth-d1';
import { AccountClient } from '@/components/sections/AccountClient';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'บัญชีของฉัน',
  description: 'ติดตามประวัติออเดอร์ สถานะพัสดุ ที่อยู่ที่บันทึกไว้ และไฟล์ดาวน์โหลด Wallpaper',
};

export default async function AccountPage() {
  const sessionUser = await getSessionUser();
  const [orders, allProducts] = await Promise.all([
    getOrdersForUser(sessionUser?.id ?? null),
    getProducts(),
  ]);

  const digitalProducts = allProducts.filter((p) => p.is_digital);

  return (
    <PageTransition>
      <AccountClient initialOrders={orders} digitalProducts={digitalProducts} />
    </PageTransition>
  );
}
