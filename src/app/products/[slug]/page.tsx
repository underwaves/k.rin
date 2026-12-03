import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlug, getProducts } from '@/lib/store-service';
import { ProductDetailClient } from '@/components/sections/ProductDetailClient';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: 'ไม่พบสินค้า' };
  }
  return {
    title: product.title,
    description: product.subtitle || product.description.slice(0, 155),
    openGraph: {
      title: product.title,
      description: product.subtitle || product.description.slice(0, 155),
      images: product.images?.[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const allProducts = await getProducts();
  const related = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.zone === product.zone || p.product_type_id === product.product_type_id)
    )
    .slice(0, 4);

  return (
    <PageTransition>
      <ProductDetailClient product={product} relatedProducts={related} />
    </PageTransition>
  );
}
