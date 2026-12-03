'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Image as ImageIcon, KeyRound, Sparkles, Layers, Package, type LucideIcon } from 'lucide-react';
import type { ProductType } from '@/types/database';

const ICON_MAP: Record<string, LucideIcon> = {
  image: ImageIcon,
  'key-round': KeyRound,
  sparkles: Sparkles,
  layers: Layers,
  package: Package,
};

interface ProductTypesSectionProps {
  types: ProductType[];
  countsByTypeId: Record<string, number>;
}

export function ProductTypesSection({ types, countsByTypeId }: ProductTypesSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-800/80">
            ประเภทสินค้า
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-ink sm:text-2xl">
            เลือกชมตามรูปแบบผลงาน
          </h2>
        </div>
      </div>

      <div className="flex gap-3.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-4">
        {types.map((type, idx) => {
          const Icon = ICON_MAP[type.icon_name] || Sparkles;
          const count = countsByTypeId[type.id] ?? 0;

          return (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="min-w-[210px] sm:min-w-0"
            >
              <Link
                href={`/shop?type=${type.slug}`}
                className="glass-card group flex items-center gap-3.5 rounded-full px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-white"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-100 text-emerald-800 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-base font-semibold text-ink">
                    {type.name_th}
                  </p>
                  <p className="truncate text-xs text-emerald-800/75">
                    {count} ชิ้น {type.is_digital ? '• ดิจิทัล' : '• พร้อมแพ็กส่ง'}
                  </p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
