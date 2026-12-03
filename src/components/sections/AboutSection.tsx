'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { HangingSpider } from '@/components/svg/HangingSpider';
import { CornerWebSvg } from '@/components/svg/CornerWebSvg';
import { Modal } from '@/components/ui/Modal';
import { BLUR_DATA_URL } from '@/lib/format';
import type { SiteContentSettings } from '@/types/database';

function CountUpNumber({ target, suffix = '+' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReducedMotion = useReducedMotion();
  const [val, setVal] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion) {
      setVal(target);
      return;
    }
    let frame = 0;
    const totalFrames = 36;
    const step = () => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setVal(Math.round(target * progress));
      if (frame < totalFrames) {
        requestAnimationFrame(step);
      }
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [inView, target, prefersReducedMotion]);

  return (
    <span ref={ref} className="font-serif text-3xl font-bold text-emerald-800 sm:text-4xl">
      {val.toLocaleString('th-TH')}
      {suffix}
    </span>
  );
}

export function AboutSection({ content }: { content: SiteContentSettings }) {
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Interactive Hanging Spider Easter Egg at Top Right */}
      <div className="absolute right-6 top-0 sm:right-12">
        <HangingSpider threadHeight={58} />
      </div>

      <div className="shoji-frame glass-card relative overflow-hidden rounded-4xl p-7 sm:p-12">
        {/* Subtle Kanji Watermark 蝶 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -right-4 select-none font-jp text-[160px] leading-none text-emerald-800/[0.05]"
        >
          蝶
        </span>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Story */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="mb-3 flex items-center gap-2.5">
              <HankoStamp char="縁" tone="emerald" size="sm" />
              <span className="text-xs font-medium uppercase tracking-[0.22em] text-emerald-800">
                เกี่ยวกับร้าน {content.shop_name}
              </span>
            </div>

            <h2 className="text-display-section font-serif font-bold text-ink">
              {content.about_title}
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-ink/80 sm:text-base">
              {content.about_description}
            </p>

            {/* Count-up Stats */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-mint-200 pt-6">
              <div>
                <CountUpNumber target={content.stat_artworks} />
                <p className="mt-1 text-xs text-ink/70 sm:text-sm">
                  {content.stat_artworks_label || 'ผลงานต้นฉบับ'}
                </p>
              </div>
              <div>
                <CountUpNumber target={content.stat_preorders} />
                <p className="mt-1 text-xs text-ink/70 sm:text-sm">
                  {content.stat_preorders_label || 'รอบพรีออเดอร์'}
                </p>
              </div>
              <div>
                <CountUpNumber target={content.stat_dreamers} />
                <p className="mt-1 text-xs text-ink/70 sm:text-sm">
                  {content.stat_dreamers_label || 'นักสะสมความฝัน'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Official Mascot Gallery Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="flex justify-center lg:col-span-5"
          >
            <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-mint-200 bg-gradient-to-br from-forest-900 via-emerald-800 to-forest-950 p-3.5 text-mint-50 shadow-emerald-soft">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`ขยายดูภาพมาสคอตประจำร้าน ${content.shop_name}`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-mint-200/35"
              >
                <Image
                  src={content.mascot_image_url || '/images/mascot.jpg'}
                  alt={`มาสคอตประจำร้าน ${content.shop_name}`}
                  fill
                  sizes="(max-width: 1024px) 90vw, 360px"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <CornerWebSvg className="pointer-events-none absolute left-0 top-0 h-14 w-14 text-gold-glow/85" />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-forest-950/75 px-3 py-1.5 text-xs text-mint-50 backdrop-blur-md transition group-hover:bg-emerald-600">
                  <ZoomIn className="h-3.5 w-3.5" />
                  ชมภาพเต็ม
                </span>
              </button>

              <div className="mt-3 flex items-center justify-between px-1">
                <div>
                  <p className="font-serif text-sm font-semibold text-mint-50">
                    {content.mascot_name || `มาสคอตประจำร้าน ${content.shop_name}`}
                  </p>
                  <p className="font-jp text-[11px] tracking-[0.2em] text-gold-glow/85">
                    {content.mascot_caption || '一針一夢 • ทุกเส้นสายถักทอด้วยหัวใจ'}
                  </p>
                </div>
                <HankoStamp char="夢" tone="blush" size="sm" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Full Mascot Lightbox Modal */}
      <Modal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={`${content.mascot_name || `มาสคอตประจำร้าน ${content.shop_name}`} (${content.shop_name_jp})`}
        maxWidthClass="max-w-xl"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-forest-950">
          <Image
            src={content.mascot_image_url || '/images/mascot.jpg'}
            alt={`มาสคอตประจำร้าน ${content.shop_name} ฉบับเต็ม`}
            fill
            sizes="(max-width: 768px) 95vw, 540px"
            className="object-contain"
          />
        </div>
      </Modal>
    </section>
  );
}
