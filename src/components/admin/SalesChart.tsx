'use client';

import React from 'react';
import { formatPrice } from '@/lib/format';

interface SalesPoint {
  label: string;
  amount: number;
}

export function SalesChart({ data }: { data: SalesPoint[] }) {
  const max = Math.max(...data.map((d) => d.amount), 100);

  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-serif text-lg font-bold text-ink">ภาพรวมยอดขาย 7 วันล่าสุด</h2>
          <p className="text-xs text-ink/65">คำนวณจากคำสั่งซื้อที่ไม่ถูกยกเลิก</p>
        </div>
        <span className="rounded-full bg-mint-100 px-3 py-1 text-xs font-medium text-emerald-800">
          หน่วย: บาท
        </span>
      </div>

      <div className="flex h-52 items-end gap-2 sm:gap-4">
        {data.map((point) => {
          const pct = Math.max(Math.round((point.amount / max) * 100), point.amount > 0 ? 12 : 4);
          return (
            <div key={point.label} className="group flex flex-1 flex-col items-center gap-2">
              <span className="text-[10px] font-semibold text-emerald-800 opacity-80 transition group-hover:opacity-100 sm:text-xs">
                {point.amount > 0 ? formatPrice(point.amount) : '-'}
              </span>
              <div className="flex h-36 w-full items-end justify-center rounded-2xl bg-mint-100/60 p-1">
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full max-w-[42px] rounded-xl bg-gradient-to-t from-emerald-800 via-emerald-600 to-emerald-500 transition-all duration-500 group-hover:from-forest-900 group-hover:to-emerald-500"
                />
              </div>
              <span className="text-[11px] text-ink/70">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
