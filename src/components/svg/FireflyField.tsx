'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

const FIREFLIES = [
  { id: 1, left: '8%', top: '20%', size: 16, delay: 0, dur: 4.8 },
  { id: 2, left: '22%', top: '62%', size: 14, delay: 1.1, dur: 5.4 },
  { id: 3, left: '38%', top: '16%', size: 18, delay: 0.6, dur: 4.2 },
  { id: 4, left: '58%', top: '34%', size: 14, delay: 1.8, dur: 5.8 },
  { id: 5, left: '76%', top: '22%', size: 20, delay: 0.3, dur: 4.5 },
  { id: 6, left: '86%', top: '58%', size: 16, delay: 2.1, dur: 5.1 },
  { id: 7, left: '68%', top: '76%', size: 14, delay: 1.4, dur: 4.9 },
  { id: 8, left: '16%', top: '80%', size: 16, delay: 0.9, dur: 5.6 },
  { id: 9, left: '49%', top: '68%', size: 18, delay: 2.5, dur: 4.7 },
  { id: 10, left: '92%', top: '36%', size: 14, delay: 1.6, dur: 5.2 },
  { id: 11, left: '30%', top: '42%', size: 16, delay: 0.4, dur: 5.0 },
  { id: 12, left: '70%', top: '48%', size: 18, delay: 1.9, dur: 4.4 },
];

/**
 * หิ่งห้อยเรืองแสงด้วย CSS ล้วน + radial-gradient (ไม่ใช้ box-shadow 40px และไม่กิน JS loop)
 * ลื่นและประหยัดหน่วยความจำ GPU บน iOS Safari / Chrome
 */
export function FireflyField({
  count = 8,
  intense = false,
}: {
  count?: number;
  intense?: boolean;
}) {
  const { isDark } = useTheme();
  const glowing = intense || isDark;
  const list = FIREFLIES.slice(0, Math.min(count, FIREFLIES.length));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {list.map((f, idx) => (
        <span
          key={f.id}
          style={
            {
              left: f.left,
              top: f.top,
              width: glowing ? f.size + 6 : f.size,
              height: glowing ? f.size + 6 : f.size,
              background: glowing
                ? 'radial-gradient(circle, #FFF8D6 0%, rgba(243,230,179,0.85) 28%, rgba(47,181,132,0.45) 60%, transparent 75%)'
                : 'radial-gradient(circle, #FFF8D6 0%, rgba(243,230,179,0.7) 35%, transparent 72%)',
              '--ff-dur': `${f.dur}s`,
              '--ff-delay': `${f.delay}s`,
            } as React.CSSProperties
          }
          className={`firefly-drift absolute rounded-full ${idx >= 5 ? 'hidden sm:block' : ''}`}
        />
      ))}
    </div>
  );
}
