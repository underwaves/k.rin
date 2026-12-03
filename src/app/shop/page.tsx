import type { Metadata } from 'next';
import { getAllSettings, getProducts, getProductTypes } from '@/lib/store-service';
import { ShopClient } from '@/components/sections/ShopClient';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'เลือกชมสินค้าทั้งหมด',
  description:
    'เลือกชมสินค้าของนักวาดครบทั้งโซนพรีออเดอร์ โซนแจกฟรี และโซนพร้อมส่ง',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ zone?: string; type?: string; q?: string }>;
}) {
  const [query, products, productTypes, settings] = await Promise.all([
    searchParams,
    getProducts(),
    getProductTypes(),
    getAllSettings(),
  ]);

  const initialZone =
    query.zone === 'preorder' ||
    query.zone === 'giveaway' ||
    query.zone === 'sale'
      ? query.zone
      : 'all';

  return (
    <PageTransition>
      <ShopClient
        products={products}
        productTypes={productTypes}
        shopName={settings.site_content.shop_name}
        initialZone={initialZone}
        initialType={query.type || 'all'}
        initialQuery={query.q || ''}
      />
    </PageTransition>
  );
}
