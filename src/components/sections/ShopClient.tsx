'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, Sparkles, RotateCcw } from 'lucide-react';
import type { Product, ProductType, ZoneType } from '@/types/database';
import { ProductCard } from '@/components/ui/ProductCard';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { Button } from '@/components/ui/Button';

interface ShopClientProps {
  products: Product[];
  productTypes: ProductType[];
  shopName?: string;
  initialZone: ZoneType | 'all';
  initialType: string;
  initialQuery: string;
}

const ZONE_TABS: { key: ZoneType | 'all'; label: string; jp: string }[] = [
  { key: 'all', label: 'ทั้งหมด', jp: '全' },
  { key: 'preorder', label: 'พรีออเดอร์', jp: '予約' },
  { key: 'giveaway', label: 'แจกฟรี', jp: '贈呈' },
  { key: 'sale', label: 'พร้อมส่ง', jp: '販売' },
];

type SortKey = 'newest' | 'price_asc' | 'price_desc' | 'name_asc';

export function ShopClient({
  products,
  productTypes,
  shopName = 'Suichou',
  initialZone,
  initialType,
  initialQuery,
}: ShopClientProps) {
  const router = useRouter();
  const [zone, setZone] = useState<ZoneType | 'all'>(initialZone);
  const [typeSlug, setTypeSlug] = useState<string>(initialType);
  const [query, setQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortKey>('newest');

  useEffect(() => {
    setZone(initialZone);
    setTypeSlug(initialType);
  }, [initialZone, initialType]);

  const updateUrl = (nextZone: ZoneType | 'all', nextType: string) => {
    const params = new URLSearchParams();
    if (nextZone !== 'all') params.set('zone', nextZone);
    if (nextType !== 'all') params.set('type', nextType);
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false });
  };

  const handleZoneChange = (z: ZoneType | 'all') => {
    setZone(z);
    updateUrl(z, typeSlug);
  };

  const handleTypeChange = (slug: string) => {
    setTypeSlug(slug);
    updateUrl(zone, slug);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (zone !== 'all' && p.zone !== zone) return false;
      if (typeSlug !== 'all' && p.product_type?.slug !== typeSlug) return false;
      if (q) {
        const hay = `${p.title} ${p.subtitle} ${p.description} ${p.product_type?.name_th || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'name_asc') return a.title.localeCompare(b.title, 'th');
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [products, zone, typeSlug, query, sortBy]);

  const resetFilters = () => {
    setZone('all');
    setTypeSlug('all');
    setQuery('');
    setSortBy('newest');
    router.replace('/shop', { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="relative mb-8 overflow-hidden rounded-4xl border border-emerald-500/25 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-7 text-mint-50 shadow-emerald-soft sm:p-10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-6 select-none font-jp text-[140px] text-mint-100/[0.06]"
        >
          夢
        </span>
        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <HankoStamp char="夢" tone="blush" size="sm" />
          <span className="font-jp text-xs tracking-[0.25em] text-gold-glow">
            {shopName.toUpperCase()} CATALOG
          </span>
        </div>
        <h1 className="text-display-section relative z-10 mt-2 font-serif font-bold text-mint-50">
          คลังสินค้า <span className="font-brand font-normal tracking-wide">{shopName}</span>
        </h1>
        <p className="relative z-10 mt-2 max-w-xl text-sm text-mint-200/85">
          เลือกชมผลงานได้ตามโซนพรีออเดอร์ แจกฟรี หรือพร้อมส่ง กรองตามประเภทและค้นหาได้ทันที
        </p>
      </div>

      {/* Zone Tabs */}
      <div
        role="tablist"
        aria-label="เลือกโซนสินค้า"
        className="mb-5 flex flex-wrap gap-2"
      >
        {ZONE_TABS.map((tab) => {
          const active = zone === tab.key;
          const count =
            tab.key === 'all'
              ? products.length
              : products.filter((p) => p.zone === tab.key).length;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleZoneChange(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-emerald-soft'
                  : 'border-mint-200 bg-white/85 text-ink hover:border-emerald-500 hover:bg-mint-100'
              }`}
            >
              <span className="font-jp text-xs opacity-75">{tab.jp}</span>
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  active ? 'bg-white/20 text-white' : 'bg-mint-100 text-emerald-800'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card mb-8 flex flex-col gap-4 rounded-3xl p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Product Type Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            ประเภท:
          </span>
          <button
            type="button"
            onClick={() => handleTypeChange('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              typeSlug === 'all'
                ? 'bg-forest-900 text-mint-50'
                : 'bg-mint-100/80 text-ink hover:bg-mint-200'
            }`}
          >
            ทุกประเภท
          </button>
          {productTypes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTypeChange(t.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                typeSlug === t.slug
                  ? 'bg-forest-900 text-mint-50'
                  : 'bg-mint-100/80 text-ink hover:bg-mint-200'
              }`}
            >
              {t.name_th}
            </button>
          ))}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อสินค้า..."
              aria-label="ค้นหาสินค้า"
              className="h-10 w-full rounded-2xl border border-mint-200 bg-white/90 pl-10 pr-4 text-sm text-ink placeholder:text-ink/45 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="เรียงลำดับสินค้า"
            className="h-10 rounded-2xl border border-mint-200 bg-white/90 px-3.5 text-sm text-ink focus:border-emerald-500 focus:outline-none"
          >
            <option value="newest">เรียงตาม: มาใหม่ล่าสุด</option>
            <option value="price_asc">ราคา: ต่ำ → สูง</option>
            <option value="price_desc">ราคา: สูง → ต่ำ</option>
            <option value="name_asc">ชื่อสินค้า: ก → ฮ</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-5 flex items-center justify-between text-sm text-ink/75">
        <span>พบสินค้าทั้งหมด {filtered.length} รายการ</span>
        {(zone !== 'all' || typeSlug !== 'all' || query) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* Product Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-100 text-emerald-600">
            <Sparkles className="h-6 w-6" />
          </span>
          {products.length === 0 ? (
            <>
              <h2 className="font-serif text-xl font-bold text-ink">
                ยังไม่มีสินค้าในร้านในขณะนี้
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink/70">
                กำลังเตรียมผลงานใหม่เร็วๆ นี้ (ผู้ดูแลร้านสามารถเพิ่มสินค้าได้จากระบบหลังบ้านเมนู{' '}
                <strong>จัดการสินค้า</strong>)
              </p>
            </>
          ) : (
            <>
              <h2 className="font-serif text-xl font-bold text-ink">
                ยังไม่พบสินค้าที่ตรงกับตัวกรอง
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink/70">
                ลองเปลี่ยนคำค้นหาหรือเลือกดูโซนอื่นดูนะ ผลงานชิ้นโปรดอาจรอคุณอยู่ในอีกมุมหนึ่งของป่า
              </p>
              <Button className="mt-6" variant="secondary" onClick={resetFilters}>
                <RotateCcw className="h-4 w-4" />
                แสดงสินค้าทั้งหมด
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
