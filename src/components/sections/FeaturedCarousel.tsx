'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { Product } from '@/types/database';
import { ProductCard } from '@/components/ui/ProductCard';

export function FeaturedCarousel({ products }: { products: Product[] }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const slide = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const distance = Math.max(scrollRef.current.clientWidth * 0.78, 300);
    scrollRef.current.scrollBy({
      left: dir === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-jp text-xs tracking-[0.26em] text-emerald-800/80">
            厳選作品 • สินค้าแนะนำและมาใหม่
          </p>
          <h2 className="text-display-section mt-1 font-serif font-bold text-ink">
            ผลงานเด่นจากผืนป่าแห่งฝัน
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => slide('left')}
            aria-label="เลื่อนซ้าย"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-mint-200 bg-white/85 text-ink shadow-sm transition hover:border-emerald-500 hover:bg-mint-100"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => slide('right')}
            aria-label="เลื่อนขวา"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-mint-200 bg-white/85 text-ink shadow-sm transition hover:border-emerald-500 hover:bg-mint-100"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <Link
            href="/shop"
            className="ml-2 hidden items-center gap-1 rounded-full border border-emerald-500/35 bg-mint-100 px-4 py-2 text-xs font-medium text-emerald-800 transition hover:bg-emerald-600 hover:text-white sm:inline-flex"
          >
            <span>ดูทั้งหมด</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Swipeable Carousel or Graceful Empty State */}
      {products.length === 0 ? (
        <div className="glass-card rounded-3xl border border-dashed border-emerald-500/35 px-6 py-12 text-center">
          <p className="font-serif text-lg font-semibold text-ink">
            กำลังเตรียมเปิดคอลเลกชันผลงานชุดใหม่
          </p>
          <p className="mt-1.5 text-sm text-ink/70">
            อดใจรออีกนิด สินค้าพรีออเดอร์ ของแจก และสินค้าพร้อมส่งจะทยอยอัปเดตเร็วๆ นี้
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product, idx) => (
            <div
              key={product.id}
              className="w-[78vw] max-w-[300px] shrink-0 snap-start sm:w-[290px] lg:w-[300px]"
            >
              <ProductCard product={product} index={idx} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
