'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ButterflySvg } from '@/components/svg/ButterflySvg';
import { FireflyField } from '@/components/svg/FireflyField';
import { useTheme } from '@/contexts/ThemeContext';

interface ButterflySpec {
  id: string;
  sizeClass: string;
  lightColor: string;
  lightAccent: string;
  darkColor: string;
  darkAccent: string;
  speed: number;
  flapDuration: number;
  initX: number;
  initY: number;
  initAngle: number;
  waveFreq: number;
  phase: number;
}

const FLOCK: ButterflySpec[] = [
  {
    id: 'smooth-bf-1',
    sizeClass: 'h-9 w-9 sm:h-11 sm:w-11',
    lightColor: '#2FB584',
    lightAccent: '#F6D6D9',
    darkColor: '#8EDDBF',
    darkAccent: '#F3E6B3',
    speed: 0.65,
    flapDuration: 0.68,
    initX: 0.14,
    initY: 0.28,
    initAngle: 0.4,
    waveFreq: 0.00075,
    phase: 0.5,
  },
  {
    id: 'smooth-bf-2',
    sizeClass: 'h-9 w-9 sm:h-11 sm:w-11',
    lightColor: '#8EDDBF',
    lightAccent: '#F6D6D9',
    darkColor: '#F3E6B3',
    darkAccent: '#8EDDBF',
    speed: 0.56,
    flapDuration: 0.78,
    initX: 0.84,
    initY: 0.24,
    initAngle: 2.6,
    waveFreq: 0.00062,
    phase: 2.1,
  },
  {
    id: 'smooth-bf-3',
    sizeClass: 'h-7 w-7 sm:h-9 sm:w-9',
    lightColor: '#F6D6D9',
    lightAccent: '#8EDDBF',
    darkColor: '#F6D6D9',
    darkAccent: '#F3E6B3',
    speed: 0.72,
    flapDuration: 0.62,
    initX: 0.2,
    initY: 0.74,
    initAngle: -0.6,
    waveFreq: 0.00084,
    phase: 3.8,
  },
  {
    id: 'smooth-bf-4',
    sizeClass: 'h-8 w-8 sm:h-10 sm:w-10',
    lightColor: '#1F9A6E',
    lightAccent: '#F3E6B3',
    darkColor: '#8EDDBF',
    darkAccent: '#F6D6D9',
    speed: 0.6,
    flapDuration: 0.74,
    initX: 0.78,
    initY: 0.68,
    initAngle: -2.4,
    waveFreq: 0.00068,
    phase: 5.2,
  },
  {
    id: 'smooth-bf-5',
    sizeClass: 'h-7 w-7 sm:h-8 sm:w-8',
    lightColor: '#8EDDBF',
    lightAccent: '#F3E6B3',
    darkColor: '#DDF5EA',
    darkAccent: '#F3E6B3',
    speed: 0.76,
    flapDuration: 0.58,
    initX: 0.52,
    initY: 0.18,
    initAngle: 1.1,
    waveFreq: 0.0009,
    phase: 1.4,
  },
  {
    id: 'smooth-bf-6',
    sizeClass: 'h-8 w-8 sm:h-9 sm:w-9',
    lightColor: '#2FB584',
    lightAccent: '#BBEBD6',
    darkColor: '#BBEBD6',
    darkAccent: '#F3E6B3',
    speed: 0.62,
    flapDuration: 0.7,
    initX: 0.38,
    initY: 0.55,
    initAngle: -1.3,
    waveFreq: 0.0007,
    phase: 4.6,
  },
];

interface SmoothFlightState {
  x: number;
  y: number;
  angle: number;
  displayAngle: number;
  turnRate: number;
}

/**
 * ฝูงผีเสื้อบินโค้งสมูทและหิ่งห้อยเรืองแสง — วางไว้ด้านหลังการ์ดทั้งหมด (z-[5])
 * เพื่อไม่ให้บังภาพสินค้าหรือข้อความบนการ์ด แต่ยังคงลอยผ่านพื้นหลังและเรืองแสงทะลุกระจกฝ้าอย่างละมุน
 */
export function AmbientNightMagic() {
  const { isDark } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const states: SmoothFlightState[] = FLOCK.map((spec) => ({
      x: width * spec.initX,
      y: height * spec.initY,
      angle: spec.initAngle,
      displayAngle: spec.initAngle,
      turnRate: 0,
    }));

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let rafId = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        prev = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min((now - prev) / 16.667, 2);
      prev = now;
      const activeCount = width < 768 ? 3 : states.length;

      for (let i = 0; i < activeCount; i += 1) {
        const s = states[i];
        const spec = FLOCK[i];

        // 1. Silky continuous harmonic curve steering
        const targetTurn =
          Math.sin(now * spec.waveFreq + spec.phase) * 0.011 +
          Math.cos(now * spec.waveFreq * 0.43 + spec.phase * 1.7) * 0.006;
        s.turnRate += (targetTurn - s.turnRate) * 0.04 * dt;
        s.angle += s.turnRate * dt;

        // 2. Soft gradual inward steering near viewport edges
        const pad = Math.min(width, height) * 0.14;
        let steerX = Math.cos(s.angle);
        let steerY = Math.sin(s.angle);
        const edgePull = 0.025 * dt;

        if (s.x < pad) steerX += edgePull * ((pad - s.x) / pad + 0.4);
        else if (s.x > width - pad) steerX -= edgePull * ((s.x - (width - pad)) / pad + 0.4);

        if (s.y < pad) steerY += edgePull * ((pad - s.y) / pad + 0.4);
        else if (s.y > height - pad) steerY -= edgePull * ((s.y - (height - pad)) / pad + 0.4);

        // 3. Gentle breeze cursor reaction
        let speedBoost = 1;
        if (pointerRef.current.active) {
          const dx = s.x - pointerRef.current.x;
          const dy = s.y - pointerRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const strength = (1 - dist / 140) * 0.05 * dt;
            steerX += (dx / dist) * strength;
            steerY += (dy / dist) * strength;
            speedBoost = 1 + (1 - dist / 140) * 0.35;
          }
        }

        s.angle = Math.atan2(steerY, steerX);

        // 4. Advance smoothly
        const currentSpeed = spec.speed * speedBoost;
        s.x += Math.cos(s.angle) * currentSpeed * dt;
        s.y += Math.sin(s.angle) * currentSpeed * dt;

        // 5. Ultra-smooth heading alignment
        let angleDiff = s.angle - s.displayAngle;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        s.displayAngle += angleDiff * 0.06 * dt;

        const deg = (s.displayAngle * 180) / Math.PI + 90;

        const el = nodeRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${deg.toFixed(2)}deg)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {/* หิ่งห้อยเรืองแสงด้านหลังการ์ดทั้งหมด */}
      <div
        className={`transition-opacity duration-700 ${
          isDark ? 'opacity-100' : 'opacity-30'
        }`}
      >
        <FireflyField count={10} intense={isDark} />
      </div>

      {/* ผีเสื้อบินสมูทด้านหลังการ์ดทั้งหมด */}
      {FLOCK.map((b, i) => (
        <div
          key={b.id}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          style={{
            left: 0,
            top: 0,
            transform: prefersReducedMotion
              ? `translate3d(${Math.round(b.initX * 100)}vw, ${Math.round(b.initY * 100)}vh, 0)`
              : 'translate3d(-100px, -100px, 0)',
          }}
          className={`absolute transition-opacity duration-500 ${
            i >= 3 ? 'hidden md:block' : ''
          } ${isDark ? 'opacity-95' : 'opacity-78'}`}
        >
          <ButterflySvg
            className={b.sizeClass}
            color={isDark ? b.darkColor : b.lightColor}
            accent={isDark ? b.darkAccent : b.lightAccent}
            flutter={!prefersReducedMotion}
            flapDuration={b.flapDuration}
            glow={isDark}
          />
        </div>
      ))}
    </div>
  );
}
