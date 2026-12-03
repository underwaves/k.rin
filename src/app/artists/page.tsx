import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getArtists, getProducts } from '@/lib/store-service';
import { ArtistsSection } from '@/components/sections/ArtistsSection';
import { ProductCard } from '@/components/ui/ProductCard';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ติดตามนักวาดและช่องทางเจ้าของร้าน',
  description:
    'ติดตามผลงานภาพวาดของนักวาดร้าน Suichou X, Instagram, Pixiv, Facebook และช่องทางเจ้าของร้านอย่างเป็นทางการ',
};

export default async function ArtistsPage() {
  const [artists, products] = await Promise.all([getArtists(), getProducts({ featured: true })]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Studio Header Banner */}
        <div className="relative overflow-hidden rounded-4xl border border-emerald-500/25 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-7 text-mint-50 shadow-emerald-soft sm:p-10">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 right-6 select-none font-jp text-[140px] text-mint-100/[0.06]"
          >
            絵
          </span>
          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <HankoStamp char="絵" tone="blush" size="sm" />
            <span className="font-jp text-xs tracking-[0.25em] text-gold-glow">
              ARTIST &amp; STUDIO CHANNELS
            </span>
          </div>
          <h1 className="text-display-section relative z-10 mt-2 font-serif font-bold text-mint-50">
            ติดตามนักวาดและเจ้าของร้าน
          </h1>
          <p className="relative z-10 mt-2 max-w-2xl text-sm text-mint-200/85">
            พื้นที่รวมทุกช่องทางของนักวาดและทีมดูแลร้าน Suichou เพื่อไม่พลาดภาพวาดใหม่ รอบพรีออเดอร์ และกิจกรรมแจกของที่ระลึก
          </p>
        </div>
      </div>

      {/* Main Artist & Shop Owner Cards */}
      <ArtistsSection artists={artists} />

      {/* Artist Featured Works Preview */}
      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-jp text-xs tracking-[0.24em] text-emerald-800/80">代表作品</p>
              <h2 className="mt-0.5 font-serif text-2xl font-bold text-ink">
                ผลงานเด่นของนักวาดในร้าน
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-800 transition hover:text-emerald-600"
            >
              ดูผลงานทั้งหมด
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}
