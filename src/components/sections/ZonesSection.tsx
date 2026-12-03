'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CalendarClock, Gift, ShoppingBag, ArrowUpRight, type LucideIcon } from 'lucide-react';
import type { Category, ZoneType } from '@/types/database';
import { CornerWebSvg } from '@/components/svg/CornerWebSvg';
import { useTheme } from '@/contexts/ThemeContext';

interface ZonesSectionProps {
  categories: Category[];
  countsByZone: Record<ZoneType, number>;
}

const ZONE_STYLE: Record<
  ZoneType,
  {
    icon: LucideIcon;
    lightCardClass: string;
    darkCardClass: string;
    iconBg: string;
    jp: string;
  }
> = {
  preorder: {
    icon: CalendarClock,
    lightCardClass:
      'from-mint-100/90 via-white/90 to-mint-50 border-emerald-500/30 hover:border-emerald-500',
    darkCardClass:
      'from-[#0d332a] via-[#09241e] to-[#0f4537] border-emerald-500/35 hover:border-gold-glow/60',
    iconBg: 'bg-emerald-600 text-white',
    jp: '予約',
  },
  giveaway: {
    icon: Gift,
    lightCardClass:
      'from-blush/45 via-white/92 to-mint-50 border-rose-300/50 hover:border-rose-400/70',
    darkCardClass:
      'from-[#261a24] via-[#122622] to-[#0c2922] border-blush/35 hover:border-blush/70',
    iconBg: 'bg-forest-900 text-blush border border-blush/30',
    jp: '贈呈',
  },
  sale: {
    icon: ShoppingBag,
    lightCardClass:
      'from-forest-900 via-forest-900 to-emerald-800 text-mint-50 border-emerald-500/35 hover:border-gold-glow/70',
    darkCardClass:
      'from-forest-900 via-forest-950 to-emerald-800/80 text-mint-50 border-emerald-500/40 hover:border-gold-glow/75',
    iconBg: 'bg-emerald-500/25 text-gold-glow border border-gold-glow/30',
    jp: '販売',
  },
};

export function ZonesSection({ categories, countsByZone }: ZonesSectionProps) {
  const { isDark: isThemeDark } = useTheme();
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-jp text-xs tracking-[0.28em] text-emerald-800/80">
            三つの領域 • โซนสินค้า
          </p>
          <h2 className="text-display-section mt-1 font-serif font-bold text-ink">
            เลือกเดินทางตามโซนที่คุณตามหา
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-800 transition hover:text-emerald-600"
        >
          ดูสินค้าทั้งหมด
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {categories.map((cat, idx) => {
          const style = ZONE_STYLE[cat.zone];
          const Icon = style.icon;
          const isDark = cat.zone === 'sale' || isThemeDark;
          const count = countsByZone[cat.zone] ?? 0;

          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <Link
                href={`/shop?zone=${cat.zone}`}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border bg-gradient-to-br p-7 shadow-emerald-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-emerald-hover ${
                  isThemeDark ? style.darkCardClass : style.lightCardClass
                }`}
              >
                <CornerWebSvg
                  className={`pointer-events-none absolute right-0 top-0 h-16 w-16 -scale-x-100 ${
                    isDark ? 'text-mint-300/40' : 'text-emerald-600/45'
                  }`}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-105 ${style.iconBg}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span
                      className={`font-jp text-2xl font-bold opacity-25 transition group-hover:opacity-45 ${
                        isDark ? 'text-gold-glow' : 'text-emerald-800'
                      }`}
                    >
                      {style.jp}
                    </span>
                  </div>

                  <h3
                    className={`mt-5 font-serif text-2xl font-bold ${
                      isDark ? 'text-mint-50' : 'text-ink'
                    }`}
                  >
                    {cat.name_th}
                  </h3>
                  <p
                    className={`mt-1 text-xs font-medium ${
                      isDark ? 'text-gold-glow/90' : 'text-emerald-800'
                    }`}
                  >
                    {cat.subtitle_th}
                  </p>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      isDark ? 'text-mint-200/85' : 'text-ink/75'
                    }`}
                  >
                    {cat.description_th}
                  </p>
                </div>

                <div
                  className={`mt-6 flex items-center justify-between border-t pt-4 text-sm font-medium ${
                    isDark ? 'border-mint-300/20 text-mint-100' : 'border-mint-200 text-emerald-800'
                  }`}
                >
                  <span>ทั้งหมด {count} รายการ</span>
                  <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-1">
                    เข้าสู่โซน
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
