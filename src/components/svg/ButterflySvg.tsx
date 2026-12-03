'use client';

import React, { useId } from 'react';

interface ButterflySvgProps {
  className?: string;
  color?: string;
  accent?: string;
  flutter?: boolean;
  flapDuration?: number;
  glow?: boolean;
}

/**
 * ผีเสื้อปีกพริ้วสมูท (2D GPU scaleX แยกปีกซ้าย-ขวา รอบแกนลำตัว)
 * ปลอดภัย 100% บน iOS Safari / Chrome WebKit (ไม่ใช้ preserve-3d + drop-shadow ซ้อนกันที่ทำให้ GPU Crash)
 */
export function ButterflySvg({
  className = 'w-8 h-8',
  color = '#8EDDBF',
  accent = '#F6D6D9',
  flutter = true,
  flapDuration = 0.72,
  glow = false,
}: ButterflySvgProps) {
  const uid = useId().replace(/:/g, '');
  const gradFore = `bf-f-${uid}`;
  const gradHind = `bf-h-${uid}`;

  const wingEdge = glow ? '#F3E6B3' : '#0F5C45';
  const bodyFill = glow ? '#F3E6B3' : '#0B2E26';
  const durStyle = { '--bf-dur': `${flapDuration}s` } as React.CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={durStyle}
      className={`relative inline-flex items-center justify-center ${
        flutter ? 'bf-bob' : ''
      } ${className}`}
    >
      {/* Lightweight Bioluminescent Radial Aura (zero GPU blur/filter cost) */}
      {glow && (
        <span
          className="pointer-events-none absolute -inset-2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(243,230,179,0.5) 0%, rgba(142,221,191,0.28) 45%, transparent 74%)',
          }}
        />
      )}

      {/* Left Wing Half (hinged at right center = body centerline) */}
      <div className={`relative h-full w-1/2 ${flutter ? 'bf-wing-left' : ''}`}>
        <svg
          viewBox="0 0 40 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradFore} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.96" />
              <stop offset="65%" stopColor={accent} stopOpacity="0.88" />
              <stop offset="100%" stopColor="#F3E6B3" stopOpacity={glow ? '0.92' : '0.42'} />
            </linearGradient>
            <linearGradient id={gradHind} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.92" />
              <stop offset="100%" stopColor={color} stopOpacity="0.82" />
            </linearGradient>
          </defs>
          <path
            d="M40 33 C30 9 7 4 4 21 C2 32 14 39 27 38 C33 38 37 37 40 36 Z"
            fill={`url(#${gradFore})`}
            stroke={wingEdge}
            strokeWidth={glow ? '0.9' : '0.6'}
            strokeOpacity={glow ? '0.85' : '0.28'}
          />
          <path
            d="M40 37 C24 39 11 49 16 58 C19 63 23 60 24 67 C27 61 33 57 36 50 C38 46 39 42 40 38 Z"
            fill={`url(#${gradHind})`}
            stroke={wingEdge}
            strokeWidth={glow ? '0.8' : '0.5'}
            strokeOpacity={glow ? '0.75' : '0.24'}
          />
          <path
            d="M38 33 Q24 22 12 18 M37 35 Q22 30 11 31 M37 39 Q25 46 21 56"
            stroke="#FFFFFF"
            strokeOpacity={glow ? '0.6' : '0.35'}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <circle
            cx="17"
            cy="22"
            r={glow ? '3' : '2.2'}
            fill="#F3E6B3"
            fillOpacity={glow ? '0.98' : '0.78'}
          />
          <circle
            cx="24"
            cy="49"
            r={glow ? '2.1' : '1.5'}
            fill="#FFFFFF"
            fillOpacity={glow ? '0.92' : '0.6'}
          />
        </svg>
      </div>

      {/* Right Wing Half (mirrored, hinged at left center = body centerline) */}
      <div className={`relative h-full w-1/2 ${flutter ? 'bf-wing-right' : ''}`}>
        <svg
          viewBox="0 0 40 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full -scale-x-100 overflow-visible"
        >
          <defs>
            <linearGradient id={`${gradFore}-r`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.96" />
              <stop offset="65%" stopColor={accent} stopOpacity="0.88" />
              <stop offset="100%" stopColor="#F3E6B3" stopOpacity={glow ? '0.92' : '0.42'} />
            </linearGradient>
            <linearGradient id={`${gradHind}-r`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.92" />
              <stop offset="100%" stopColor={color} stopOpacity="0.82" />
            </linearGradient>
          </defs>
          <path
            d="M40 33 C30 9 7 4 4 21 C2 32 14 39 27 38 C33 38 37 37 40 36 Z"
            fill={`url(#${gradFore}-r)`}
            stroke={wingEdge}
            strokeWidth={glow ? '0.9' : '0.6'}
            strokeOpacity={glow ? '0.85' : '0.28'}
          />
          <path
            d="M40 37 C24 39 11 49 16 58 C19 63 23 60 24 67 C27 61 33 57 36 50 C38 46 39 42 40 38 Z"
            fill={`url(#${gradHind}-r)`}
            stroke={wingEdge}
            strokeWidth={glow ? '0.8' : '0.5'}
            strokeOpacity={glow ? '0.75' : '0.24'}
          />
          <path
            d="M38 33 Q24 22 12 18 M37 35 Q22 30 11 31 M37 39 Q25 46 21 56"
            stroke="#FFFFFF"
            strokeOpacity={glow ? '0.6' : '0.35'}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <circle
            cx="17"
            cy="22"
            r={glow ? '3' : '2.2'}
            fill="#F3E6B3"
            fillOpacity={glow ? '0.98' : '0.78'}
          />
          <circle
            cx="24"
            cy="49"
            r={glow ? '2.1' : '1.5'}
            fill="#FFFFFF"
            fillOpacity={glow ? '0.92' : '0.6'}
          />
        </svg>
      </div>

      {/* Crisp Center Body & Antennae */}
      <svg
        viewBox="0 0 80 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <circle cx="40" cy="27" r="2.1" fill={bodyFill} />
        <ellipse cx="40" cy="39" rx="1.8" ry="11" fill={bodyFill} />
        <path
          d="M39 25 Q34 14 29 12 M41 25 Q46 14 51 12"
          stroke={bodyFill}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="29" cy="12" r="1.3" fill="#F3E6B3" />
        <circle cx="51" cy="12" r="1.3" fill="#F3E6B3" />
      </svg>
    </div>
  );
}
