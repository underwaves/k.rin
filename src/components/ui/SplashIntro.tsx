'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';
import { ButterflySvg } from '@/components/svg/ButterflySvg';
import { FireflyField } from '@/components/svg/FireflyField';
import type { SiteContentSettings } from '@/types/database';

const SPLASH_KEY = 'suichou_splash_v4';
const SKIP_INITIAL_PATHS = ['/login', '/register', '/forgot-password', '/checkout', '/account'];

const FLOATING_BUTTERFLIES = [
  {
    id: 'sb-1',
    startClass: 'left-[14%] top-[24%]',
    size: 'h-9 w-9 sm:h-11 sm:w-11',
    color: '#8EDDBF',
    accent: '#F6D6D9',
    x: [0, 72, 130, 62, -24, 0],
    y: [0, -42, 18, 56, 20, 0],
    rotate: [-12, 14, -8, 18, -10, -12],
    dur: 11,
    flap: 0.62,
    delay: 0.15,
    exitX: -180,
    exitY: -120,
  },
  {
    id: 'sb-2',
    startClass: 'right-[16%] top-[22%]',
    size: 'h-8 w-8 sm:h-10 sm:w-10',
    color: '#F6D6D9',
    accent: '#F3E6B3',
    x: [0, -68, -120, -45, 28, 0],
    y: [0, 34, -28, -52, -12, 0],
    rotate: [14, -16, 10, -12, 8, 14],
    dur: 12.5,
    flap: 0.56,
    delay: 0.35,
    exitX: 190,
    exitY: -110,
  },
  {
    id: 'sb-3',
    startClass: 'left-[20%] bottom-[26%]',
    size: 'h-7 w-7 sm:h-9 sm:w-9',
    color: '#F3E6B3',
    accent: '#8EDDBF',
    x: [0, 58, 110, 42, -18, 0],
    y: [0, -54, -22, 32, -14, 0],
    rotate: [-8, 16, -6, 12, -10, -8],
    dur: 10.5,
    flap: 0.68,
    delay: 0.55,
    exitX: -160,
    exitY: -150,
  },
  {
    id: 'sb-4',
    startClass: 'right-[20%] bottom-[28%]',
    size: 'h-8 w-8 sm:h-10 sm:w-10',
    color: '#BBEBD6',
    accent: '#F6D6D9',
    x: [0, -55, -105, -30, 25, 0],
    y: [0, -38, 22, -44, 16, 0],
    rotate: [10, -14, 12, -18, 6, 10],
    dur: 13.2,
    flap: 0.58,
    delay: 0.25,
    exitX: 175,
    exitY: -145,
  },
  {
    id: 'sb-5',
    startClass: 'left-[46%] top-[14%]',
    size: 'h-6 w-6 sm:h-7 sm:w-7',
    color: '#DDF5EA',
    accent: '#F3E6B3',
    x: [0, 48, -32, 36, -24, 0],
    y: [0, 26, 48, -18, 12, 0],
    rotate: [6, -12, 14, -8, 10, 6],
    dur: 9.8,
    flap: 0.52,
    delay: 0.45,
    exitX: 40,
    exitY: -190,
  },
  {
    id: 'sb-6',
    startClass: 'right-[36%] bottom-[18%]',
    size: 'h-6 w-6 sm:h-8 sm:w-8',
    color: '#8EDDBF',
    accent: '#F3E6B3',
    x: [0, -42, 36, -28, 18, 0],
    y: [0, -36, -60, -14, 18, 0],
    rotate: [-10, 12, -14, 8, -6, -10],
    dur: 11.8,
    flap: 0.64,
    delay: 0.7,
    exitX: 110,
    exitY: -170,
  },
];

const SAKURA_PETALS = [
  { id: 'p1', left: '18%', delay: 0, dur: 9 },
  { id: 'p2', left: '38%', delay: 2.2, dur: 11 },
  { id: 'p3', left: '64%', delay: 1.1, dur: 10 },
  { id: 'p4', left: '82%', delay: 3.4, dur: 12 },
];

export function SplashIntro({ site }: { site?: SiteContentSettings }) {
  const shopName = site?.shop_name || 'Suichou';
  const shopNameJp = site?.shop_name_jp || '夢の精霊';
  const splashTagline =
    site?.splash_tagline || 'สายลมยามค่ำพัดพาฝีแปรงและแสงหิ่งห้อย มาถักทอเป็นความฝันให้คุณ';
  const mascotSrc = site?.mascot_image_url || '/images/mascot.jpg';
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => pathname === '/');
  const [leaving, setLeaving] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    if (pathname === '/') {
      setVisible(true);
      return;
    }
    if (SKIP_INITIAL_PATHS.some((p) => pathname?.startsWith(p))) {
      return;
    }
    try {
      if (!sessionStorage.getItem(SPLASH_KEY)) {
        setVisible(true);
      }
    } catch {
      // ignore
    }
  }, [pathname]);

  const handleEnter = () => {
    if (leaving) return;
    setLeaving(true);
    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore
    }
    setTimeout(() => {
      setVisible(false);
    }, prefersReducedMotion ? 120 : 620);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: leaving ? 0 : 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-forest-950 via-forest-900 to-[#061A15] px-6 text-mint-50"
          role="dialog"
          aria-modal="true"
          aria-label="ประตูสู่ร้าน Suichou"
        >
          {/* Soft Breathing Moonlight Aura (radial-gradient only, zero GPU blur-3xl) */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full sm:h-[560px] sm:w-[560px]"
            style={{
              background:
                'radial-gradient(circle, rgba(243,230,179,0.22) 0%, rgba(47,181,132,0.16) 38%, transparent 70%)',
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: leaving ? 1.35 : [0.96, 1.06, 0.96],
                    opacity: leaving ? 0 : [0.65, 1, 0.65],
                  }
            }
            transition={{ duration: 6, repeat: leaving ? 0 : Infinity, ease: 'easeInOut' }}
          />

          {/* Giant Subtle Breathing 夢 Kanji Watermark */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute select-none font-jp text-[260px] leading-none text-mint-100/[0.04] sm:text-[380px]"
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [0.98, 1.03, 0.98], opacity: [0.035, 0.06, 0.035] }
            }
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            夢
          </motion.span>

          {/* Subtle Shoji Corner Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 rounded-3xl border border-mint-300/10 sm:inset-8"
          />

          {/* Glowing Fireflies */}
          <FireflyField count={7} />

          {/* Drifting Sakura Petals */}
          {!prefersReducedMotion &&
            SAKURA_PETALS.map((petal) => (
              <motion.span
                key={petal.id}
                aria-hidden="true"
                style={{ left: petal.left, top: '-5%' }}
                className="pointer-events-none absolute h-2.5 w-3.5 rounded-full bg-blush/55"
                animate={{
                  y: ['0vh', '110vh'],
                  x: [0, 36, -24, 42],
                  rotate: [0, 140, 260, 380],
                  opacity: [0, 0.75, 0.6, 0],
                }}
                transition={{
                  duration: petal.dur,
                  delay: petal.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            ))}

          {/* Gracefully Flying Butterflies (3 on mobile, 6 on desktop) */}
          {FLOATING_BUTTERFLIES.map((b, idx) => (
            <motion.div
              key={b.id}
              aria-hidden="true"
              className={`pointer-events-none absolute z-10 ${idx >= 3 ? 'hidden sm:block' : ''} ${b.startClass}`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={
                leaving
                  ? {
                      opacity: 0,
                      x: b.exitX,
                      y: b.exitY,
                      scale: 1.35,
                    }
                  : prefersReducedMotion
                    ? { opacity: 0.85, scale: 1 }
                    : {
                        opacity: [0.45, 1, 0.85, 1, 0.65],
                        scale: [0.9, 1.08, 0.96, 1.05, 0.9],
                        x: b.x,
                        y: b.y,
                        rotate: b.rotate,
                      }
              }
              transition={
                leaving
                  ? { duration: 0.58, ease: 'easeOut' }
                  : {
                      duration: b.dur,
                      delay: b.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
              }
            >
              <ButterflySvg
                className={b.size}
                color={b.color}
                accent={b.accent}
                flutter={!prefersReducedMotion}
                flapDuration={b.flap}
                glow
              />
            </motion.div>
          ))}

          {/* Center Flowing Mascot Medallion + Dreamcatcher & Poetic Title */}
          <motion.div
            animate={
              leaving
                ? { scale: 1.08, opacity: 0, y: -16 }
                : { scale: 1, opacity: 1, y: 0 }
            }
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative z-20 flex flex-col items-center text-center"
          >
            {/* Hanging Silk Line */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              style={{ transformOrigin: 'top center' }}
              className="-mt-6 mb-0 h-10 w-px bg-gradient-to-b from-transparent via-mint-200/45 to-mint-100/80 sm:h-12"
            />

            {/* Mascot Medallion + Swaying Dreamcatcher Pairing */}
            <div className="relative flex items-center justify-center">
              {/* Circular Mascot Portrait Frame */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                className="relative h-40 w-40 overflow-hidden rounded-full border-2 border-gold-glow/65 bg-forest-950 p-1.5 shadow-[0_0_40px_-4px_rgba(142,221,191,0.5)] sm:h-48 sm:w-48"
              >
                <div className="relative h-full w-full overflow-hidden rounded-full border border-mint-200/40">
                  <Image
                    src={mascotSrc}
                    alt={`มาสคอตประจำร้าน ${shopName}`}
                    fill
                    priority
                    sizes="192px"
                    className="object-cover object-[50%_18%]"
                  />
                </div>
              </motion.div>

              {/* Delicate Swaying Dreamcatcher Ornament Draped at Side */}
              <motion.div
                style={{ transformOrigin: 'top center' }}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        rotate: [-3.2, 3.2, -2, 2.6, -3.2],
                        y: [0, -4, 0, -2, 0],
                      }
                }
                transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -right-12 -top-2 sm:-right-16"
              >
                <DreamcatcherSvg
                  className="h-44 w-28 sm:h-52 sm:w-32"
                  animateDraw
                  swayFeathers={!prefersReducedMotion}
                  tone="light"
                />
              </motion.div>
            </div>

            {/* Brand Title */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="mt-5 font-brand text-4xl font-normal tracking-wider text-mint-50 drop-shadow-sm sm:text-5xl"
            >
              {shopName}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className="mt-1.5 font-jp text-xs tracking-[0.42em] text-gold-glow sm:text-sm"
            >
              {shopNameJp}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 0.85, y: 0 }}
              transition={{ delay: 0.72, duration: 0.6 }}
              className="mt-3 max-w-xs text-xs leading-relaxed text-mint-200/85 sm:text-sm"
            >
              {splashTagline}
            </motion.p>

            {/* Poetic Enter Button */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.88, duration: 0.55 }}
              className="mt-7 flex flex-col items-center"
            >
              <motion.button
                type="button"
                onClick={handleEnter}
                onMouseEnter={() => setBtnHovered(true)}
                onMouseLeave={() => setBtnHovered(false)}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="group relative inline-flex items-center gap-2.5 rounded-full border border-gold-glow/55 bg-gradient-to-r from-emerald-800/80 via-emerald-600/85 to-emerald-800/80 px-7 py-3.5 text-sm font-medium tracking-wide text-mint-50 shadow-[0_0_28px_-4px_rgba(142,221,191,0.5)] backdrop-blur-md transition-all duration-300 hover:border-gold-glow hover:shadow-[0_0_36px_-2px_rgba(243,230,179,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-glow sm:px-8 sm:text-base"
              >
                {!prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded-full border border-gold-glow/30"
                    animate={{ scale: [1, 1.06, 1], opacity: [0.35, 0.75, 0.35] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}

                <Sparkles className="h-4 w-4 text-gold-glow transition-transform duration-300 group-hover:rotate-12" />
                <span className="font-serif">แตะเพื่อเปิดม่านความฝัน</span>

                <span
                  aria-hidden="true"
                  className="pointer-events-none -mr-1 inline-flex transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  <ButterflySvg
                    className="h-5 w-5"
                    color="#F3E6B3"
                    accent="#F6D6D9"
                    flutter={!prefersReducedMotion}
                    flapDuration={btnHovered ? 0.35 : 0.75}
                  />
                </span>
              </motion.button>

              <span className="mt-3 font-jp text-[11px] tracking-[0.26em] text-mint-200/60">
                夢の扉を開く • เข้าสู่สตูดิโอ {shopName}
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
