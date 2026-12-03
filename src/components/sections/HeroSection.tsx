'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, Compass } from 'lucide-react';
import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';
import { ButterflySvg } from '@/components/svg/ButterflySvg';
import { FireflyField } from '@/components/svg/FireflyField';
import { ForestSilhouetteSvg } from '@/components/svg/ForestSilhouetteSvg';
import { CornerWebSvg } from '@/components/svg/CornerWebSvg';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { Button } from '@/components/ui/Button';
import { BLUR_DATA_URL } from '@/lib/format';
import type { SiteContentSettings } from '@/types/database';

interface HeroSectionProps {
  content: SiteContentSettings;
}

const BUTTERFLY_PATHS = [
  {
    id: 'bf-1',
    className: 'left-[8%] top-[22%]',
    color: '#8EDDBF',
    accent: '#F6D6D9',
    size: 'h-7 w-7',
    x: [0, 38, 18, -14, 0],
    y: [0, -24, 14, -10, 0],
    dur: 11,
  },
  {
    id: 'bf-2',
    className: 'right-[10%] top-[18%]',
    color: '#F6D6D9',
    accent: '#F3E6B3',
    size: 'h-6 w-6',
    x: [0, -32, -12, 24, 0],
    y: [0, -18, 22, -8, 0],
    dur: 13,
  },
  {
    id: 'bf-3',
    className: 'left-[22%] bottom-[26%]',
    color: '#F3E6B3',
    accent: '#8EDDBF',
    size: 'h-5 w-5',
    x: [0, 28, -16, 12, 0],
    y: [0, -28, -10, 14, 0],
    dur: 10,
  },
  {
    id: 'bf-4',
    className: 'right-[24%] bottom-[28%]',
    color: '#BBEBD6',
    accent: '#F6D6D9',
    size: 'h-6 w-6',
    x: [0, -24, 18, -12, 0],
    y: [0, 16, -24, 8, 0],
    dur: 12,
  },
];

export function HeroSection({ content }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 30));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [prefersReducedMotion]);

  return (
    <section className="relative flex min-h-[90vh] items-center overflow-hidden bg-gradient-to-b from-forest-950 via-forest-900 to-emerald-800 text-mint-50">
      {/* Ambient Radial Moon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 72% 32%, rgba(243,230,179,0.22) 0%, rgba(47,181,132,0.18) 38%, transparent 68%)',
        }}
      />

      {/* Giant Translucent Kanji Watermark 夢 */}
      <span
        aria-hidden="true"
        style={{
          transform: prefersReducedMotion
            ? undefined
            : `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0)`,
        }}
        className="pointer-events-none absolute -left-8 top-6 select-none font-jp text-[240px] leading-none text-mint-100/[0.045] transition-transform duration-300 ease-out sm:text-[360px]"
      >
        夢
      </span>

      {/* Kakemono Vertical Japanese Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-24 hidden flex-col items-center gap-3 xl:flex"
      >
        <div className="h-14 w-px bg-gradient-to-b from-transparent via-gold-glow/50 to-transparent" />
        <span className="writing-vertical font-jp text-xs tracking-[0.4em] text-mint-200/60">
          夢と蝶の森
        </span>
        <div className="h-14 w-px bg-gradient-to-b from-transparent via-mint-300/40 to-transparent" />
      </div>

      {/* Glowing Fireflies */}
      <FireflyField count={6} />

      {/* Gently Flying Butterflies (mixed depth; lighter count on mobile for iOS WebKit) */}
      {BUTTERFLY_PATHS.map((b, idx) => (
        <motion.div
          key={b.id}
          aria-hidden="true"
          className={`pointer-events-none absolute ${idx >= 2 ? 'hidden sm:block' : ''} ${idx % 2 === 0 ? 'z-10' : 'z-30'} ${b.className}`}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  x: b.x,
                  y: b.y,
                  rotate: [-6, 8, -4, 6, -6],
                }
          }
          transition={{ duration: b.dur, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ButterflySvg
            className={b.size}
            color={b.color}
            accent={b.accent}
            flutter={!prefersReducedMotion}
            glow
          />
        </motion.div>
      ))}

      {/* Main Content Container */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-28 pt-10 sm:px-6 md:grid-cols-12 lg:px-8">
        {/* Left Copy */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="md:col-span-7"
        >
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-mint-300/30 bg-forest-950/55 px-4 py-1.5 text-xs text-mint-100 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-gold-glow" />
            <span>{content.hero_badge || 'สตูดิโอนักวาด • พรีออเดอร์ / แจก / พร้อมส่ง'}</span>
            <span className="font-jp text-gold-glow">夢</span>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <h1 className="text-display-hero font-brand font-normal tracking-wide text-mint-50 drop-shadow-sm">
              {content.shop_name}
            </h1>
            <HankoStamp char="夢" tone="blush" size="md" className="mt-1" />
          </div>

          <p className="mt-2 font-jp text-sm tracking-[0.35em] text-gold-glow/90 sm:text-base">
            {content.shop_name_jp} • {content.brand_subtitle || 'DREAMCATCHER ATELIER'}
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-mint-100/90 sm:text-lg">
            {content.hero_slogan}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link href="/shop">
              <Button size="lg" variant="primary" withButterfly className="shadow-emerald-glow">
                <span>เลือกชมสินค้า</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/artists">
              <Button
                size="lg"
                variant="outline"
                className="border-mint-300/40 bg-white/10 text-mint-50 backdrop-blur-md hover:border-gold-glow hover:bg-white/20 hover:text-white"
              >
                <Compass className="h-4 w-4 text-gold-glow" />
                <span>ติดตามนักวาด</span>
              </Button>
            </Link>
          </div>

          {/* Subtle Quick Highlights (Editable from Admin) */}
          <div className="mt-10 flex flex-wrap gap-6 border-t border-mint-300/15 pt-6 text-xs text-mint-200/80 sm:text-sm">
            {(
              content.hero_highlights && content.hero_highlights.length > 0
                ? content.hero_highlights
                : [
                    { title: '100%', subtitle: 'ลายเส้นต้นฉบับโดยนักวาด' },
                    { title: '3 โซน', subtitle: 'พรีออเดอร์ • แจกฟรี • พร้อมส่ง' },
                    { title: 'แพ็กพิเศษ', subtitle: 'สไตล์กระดาษญี่ปุ่น Washi' },
                  ]
            ).map((hl, i) => (
              <div key={i}>
                <span className="font-serif text-base font-bold text-gold-glow">{hl.title}</span>{' '}
                {hl.subtitle}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Official Mascot Kakemono Showcase + Hanging Dreamcatcher */}
        <div className="relative flex items-center justify-center md:col-span-5">
          <motion.div
            style={{
              transform: prefersReducedMotion
                ? undefined
                : `translate3d(${parallax.x * 14}px, ${parallax.y * 10}px, 0)`,
            }}
            className="relative flex w-full max-w-[330px] items-center justify-center transition-transform duration-300 ease-out sm:max-w-[360px]"
          >
            {/* Glowing Emerald-Gold Halo Behind Mascot (radial-gradient, zero blur-2xl GPU cost) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 rounded-[3rem]"
              style={{
                background:
                  'radial-gradient(circle, rgba(47,181,132,0.28) 0%, rgba(243,230,179,0.14) 45%, transparent 72%)',
              }}
            />

            {/* Kakemono Scroll Top Rod */}
            <div
              aria-hidden="true"
              className="absolute -top-2.5 left-5 right-5 z-20 h-2.5 rounded-full bg-gradient-to-r from-gold-glow/60 via-gold-glow to-gold-glow/60 shadow-gold-glow"
            />

            {/* Mascot Framed Portrait */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="relative z-10 aspect-[3/4] w-full overflow-hidden rounded-3xl border border-mint-200/40 bg-forest-950/60 shadow-[0_24px_60px_-14px_rgba(7,29,24,0.8)]"
            >
              <Image
                src={content.mascot_image_url || '/images/mascot.jpg'}
                alt={`มาสคอตประจำร้าน ${content.shop_name}`}
                fill
                priority
                sizes="(max-width: 768px) 85vw, 360px"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover object-top"
              />

              {/* Subtle Corner Spiderweb Accent */}
              <CornerWebSvg className="pointer-events-none absolute left-0 top-0 z-10 h-16 w-16 text-gold-glow/85" />

              {/* Soft Bottom Gradient Caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-forest-950/90 via-forest-950/35 to-transparent p-4 pt-14">
                <div>
                  <span className="font-jp text-[10px] tracking-[0.25em] text-gold-glow">
                    OFFICIAL MASCOT
                  </span>
                  <p className="font-serif text-sm font-semibold text-mint-50">
                    {content.mascot_name || 'ภูติดักฝันแห่งผืนป่า'}
                  </p>
                </div>
                <HankoStamp char="蝶" tone="blush" size="sm" />
              </div>
            </motion.div>

            {/* Swaying Dreamcatcher Hanging Gracefully Beside Mascot */}
            <motion.div
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { rotate: [-2.6, 2.6, -2.6] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-none absolute -right-10 -top-6 z-20 hidden sm:block"
            >
              <DreamcatcherSvg
                className="h-48 w-32"
                swayFeathers={!prefersReducedMotion}
                tone="light"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Multi-Layer Organic Forest Silhouette at Bottom */}
      <ForestSilhouetteSvg className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 w-full sm:h-52 lg:h-60" />
    </section>
  );
}
