'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, MapPin, Receipt, PackageCheck } from 'lucide-react';
import type { SiteContentSettings } from '@/types/database';

const STEP_META = [
  { step: '01', jp: '壱', icon: ShoppingBag },
  { step: '02', jp: '弐', icon: MapPin },
  { step: '03', jp: '参', icon: Receipt },
  { step: '04', jp: '肆', icon: PackageCheck },
];

const DEFAULT_STEPS = [
  {
    title: 'เลือกชมและหยิบใส่ตะกร้า',
    desc: 'เลือกผลงานจากโซนพรีออเดอร์ แจกฟรี หรือพร้อมส่ง พร้อมเลือกตัวเลือกและจำนวนที่ต้องการ',
  },
  {
    title: 'กรอกข้อมูลจัดส่ง',
    desc: 'ระบุชื่อ เบอร์โทร และที่อยู่ให้ครบถ้วน หากเข้าสู่ระบบไว้สามารถเลือกที่อยู่ที่บันทึกไว้ได้ทันที',
  },
  {
    title: 'โอนเงินและแนบสลิป',
    desc: 'คัดลอกเลขบัญชีโอนเงินอย่างสะดวก แล้วอัปโหลดสลิปพร้อมพรีวิวเพื่อยืนยันคำสั่งซื้อ',
  },
  {
    title: 'ตรวจสลิปและรับความฝันถึงมือ',
    desc: 'ติดตามสถานะทุกขั้นตอนพร้อมเลขพัสดุได้ในหน้าบัญชีลูกค้า หรือดาวน์โหลดไฟล์ Wallpaper ได้ทันที',
  },
];

export function OrderStepsSection({ content }: { content?: SiteContentSettings }) {
  const heading = content?.order_steps_title || '4 ขั้นตอนเรียบง่าย สู่ของสะสมชิ้นพิเศษ';
  const stepTexts =
    content?.order_steps && content.order_steps.length === 4 ? content.order_steps : DEFAULT_STEPS;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="font-jp text-xs tracking-[0.28em] text-emerald-800/80">
          ご注文の流れ • ขั้นตอนการสั่งซื้อ
        </p>
        <h2 className="text-display-section mt-1 font-serif font-bold text-ink">{heading}</h2>
      </div>

      {/* Vine Timeline */}
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 60"
          className="pointer-events-none absolute left-0 right-0 top-12 hidden h-14 w-full lg:block"
          fill="none"
        >
          <path
            d="M80 30 Q260 6 440 30 T800 30 T1120 30"
            stroke="#2FB584"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <ellipse cx="260" cy="14" rx="9" ry="4" fill="#8EDDBF" transform="rotate(-16 260 14)" />
          <ellipse cx="620" cy="44" rx="9" ry="4" fill="#8EDDBF" transform="rotate(14 620 44)" />
          <ellipse cx="960" cy="16" rx="9" ry="4" fill="#F6D6D9" transform="rotate(-14 960 16)" />
        </svg>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEP_META.map((meta, idx) => {
            const Icon = meta.icon;
            const text = stepTexts[idx] || DEFAULT_STEPS[idx];
            return (
              <motion.div
                key={meta.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="glass-card relative flex flex-col rounded-3xl p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-gold-glow shadow-emerald-soft">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div className="text-right">
                    <span className="font-jp text-lg font-bold text-emerald-500/45">{meta.jp}</span>
                    <p className="text-[11px] font-semibold tracking-widest text-emerald-800/70">
                      STEP {meta.step}
                    </p>
                  </div>
                </div>
                <h3 className="mt-5 font-serif text-lg font-bold text-ink">{text.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">{text.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
