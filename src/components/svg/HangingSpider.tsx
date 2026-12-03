'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const DREAM_FORTUNES = [
  'คืนนี้ฝันดีระดับ 10/10 — ผีเสื้อมิ้นจะพัดพาข่าวดีมาหาคุณ',
  'น้องแมงมุมถักใยกรองเรื่องเหนื่อยใจออกหมดแล้ว พักผ่อนให้สบายนะ',
  'หิ่งห้อยกระซิบว่าผลงานชิ้นโปรดกำลังรอคุณอยู่ในโซนพรีออเดอร์',
  'ดวงสมพงษ์กับสีเขียวมรกต! วันนี้จะได้เจอเรื่องน่ารักโดยไม่คาดคิด',
  '夢 (ฝัน) — อย่าลืมจิบชาร้อนๆ แล้วชมงานศิลปะให้ใจฟูนะ',
];

interface HangingSpiderProps {
  className?: string;
  threadHeight?: number;
}

export function HangingSpider({
  className = '',
  threadHeight = 68,
}: HangingSpiderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [fortune, setFortune] = useState<string | null>(null);
  const [bouncing, setBouncing] = useState(false);

  const handleClick = () => {
    const picked = DREAM_FORTUNES[Math.floor(Math.random() * DREAM_FORTUNES.length)];
    setFortune(picked);
    setBouncing(true);
    setTimeout(() => setBouncing(false), 650);
    setTimeout(() => {
      setFortune((current) => (current === picked ? null : current));
    }, 4800);
  };

  return (
    <div className={`relative z-20 inline-flex flex-col items-center ${className}`}>
      <motion.div
        className="w-px bg-gradient-to-b from-emerald-500/20 via-emerald-600/50 to-emerald-800/70"
        animate={
          bouncing
            ? { height: [threadHeight, threadHeight * 0.45, threadHeight + 12, threadHeight] }
            : { height: threadHeight }
        }
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />

      <motion.button
        type="button"
        onClick={handleClick}
        aria-label="คลิกน้องแมงมุมจิ๋วเพื่อรับคำทำนายฝันดี"
        title="คลิกน้องแมงมุมทอฝันสิ!"
        className="group relative -mt-1 flex h-11 w-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-emerald-500"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, 4, 0],
                rotate: [-3, 3, -3],
              }
        }
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.92 }}
      >
        <svg viewBox="0 0 60 60" className="h-9 w-9 drop-shadow-sm" fill="none">
          <g stroke="#0B2E26" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 28 Q9 22 6 30" />
            <path d="M17 34 Q7 34 6 43" />
            <path d="M20 40 Q12 45 11 52" />
            <path d="M42 28 Q51 22 54 30" />
            <path d="M43 34 Q53 34 54 43" />
            <path d="M40 40 Q48 45 49 52" />
          </g>
          <ellipse cx="30" cy="22" rx="10" ry="8" fill="#0F5C45" />
          <circle cx="30" cy="35" r="13" fill="#0B2E26" />
          <circle cx="30" cy="21" r="2.2" fill="#F3E6B3" />
          <circle cx="25" cy="34" r="3.4" fill="#F2FBF7" />
          <circle cx="35" cy="34" r="3.4" fill="#F2FBF7" />
          <circle cx="25.6" cy="33.5" r="1.5" fill="#0B2E26" />
          <circle cx="35.6" cy="33.5" r="1.5" fill="#0B2E26" />
          <ellipse cx="21" cy="38" rx="2.5" ry="1.4" fill="#F6D6D9" />
          <ellipse cx="39" cy="38" rx="2.5" ry="1.4" fill="#F6D6D9" />
          <path d="M28 39 Q30 41.5 32 39" stroke="#F2FBF7" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span className="pointer-events-none absolute inset-0 rounded-full bg-gold-glow/0 transition group-hover:bg-gold-glow/30" />
      </motion.button>

      <AnimatePresence>
        {fortune && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.92 }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-gold-glow/70 bg-forest-900/95 p-3.5 text-xs leading-relaxed text-mint-50 shadow-emerald-hover backdrop-blur-md"
          >
            <div className="mb-1 flex items-center gap-1.5 font-serif text-gold-glow">
              <span className="font-jp">夢</span>
              <span>คำทำนายจากน้องแมงมุมทอฝัน</span>
            </div>
            <p className="text-mint-100/95">{fortune}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
