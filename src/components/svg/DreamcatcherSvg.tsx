'use client';

import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface DreamcatcherSvgProps {
  className?: string;
  animateDraw?: boolean;
  swayFeathers?: boolean;
  tone?: 'light' | 'emerald' | 'gold';
}

interface FeatherRenderProps {
  gradId: string;
  quillColor: string;
  scale?: number;
  flip?: boolean;
}

/**
 * ขนนกแบบมีรอยบากพริ้วไหวและเส้นขนละเอียด (ไม่แข็งเป็นรูปใบไม้)
 */
function RealisticFeather({
  gradId,
  quillColor,
  scale = 1,
  flip = false,
}: FeatherRenderProps) {
  return (
    <g transform={`scale(${flip ? -scale : scale}, ${scale})`}>
      {/* Soft Downy Fluff near Top Binding */}
      <path
        d="M0 0 C-7 5 -11 11 -6 15 C-3 12 -1 9 0 7 C1 9 3 12 6 15 C11 11 7 5 0 0 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.6"
      />
      {/* Left Vane with Organic Feathery Notches & Flowing Curve */}
      <path
        d="M0 6
           C-9 11 -16 20 -18 30
           L-11 32 L-19 36
           C-21 48 -19 60 -15 70
           L-9 69 L-14 75
           C-11 85 -6 94 2 104
           C0 84 -1 46 0 6 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.94"
      />
      {/* Right Vane with Organic Feathery Notches & Tapered Tip */}
      <path
        d="M0 6
           C8 12 14 21 15 31
           L9 34 L16 39
           C17 50 15 62 11 73
           L6 74 L10 79
           C8 88 5 96 2 104
           C1 82 1 45 0 6 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.86"
      />
      {/* Graceful Curved Central Quill (Rachis) */}
      <path
        d="M0 -2 Q-2 52 2 102"
        stroke={quillColor}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      {/* Delicate Fine Feather Barbs Fanning Outward */}
      <g
        stroke={quillColor}
        strokeWidth="0.65"
        strokeLinecap="round"
        strokeOpacity="0.48"
      >
        <path d="M-0.5 22 Q-8 25 -14 28" />
        <path d="M-1 36 Q-10 41 -17 45" />
        <path d="M-1 50 Q-10 56 -16 61" />
        <path d="M-0.5 65 Q-8 71 -12 77" />
        <path d="M0.5 80 Q-4 86 -6 91" />
        <path d="M0.5 24 Q7 27 12 30" />
        <path d="M1 39 Q9 44 14 49" />
        <path d="M1 54 Q8 60 12 65" />
        <path d="M1 69 Q6 74 9 79" />
      </g>
    </g>
  );
}

export function DreamcatcherSvg({
  className = 'w-40 h-56',
  animateDraw = false,
  swayFeathers = false,
  tone = 'emerald',
}: DreamcatcherSvgProps) {
  const uid = useId().replace(/:/g, '');
  const gradMint = `dc-f-mint-${uid}`;
  const gradEmerald = `dc-f-em-${uid}`;
  const gradBlush = `dc-f-blush-${uid}`;

  const strokeMain =
    tone === 'light' ? '#DDF5EA' : tone === 'gold' ? '#F3E6B3' : '#1F9A6E';
  const strokeSub =
    tone === 'light' ? '#8EDDBF' : tone === 'gold' ? '#DDF5EA' : '#2FB584';
  const beadColor = tone === 'light' ? '#F3E6B3' : '#F6D6D9';
  const quillColor = tone === 'light' ? '#F2FBF7' : '#DDF5EA';

  const drawTransition = animateDraw
    ? { duration: 1.05, ease: 'easeInOut' as const }
    : { duration: 0 };

  return (
    <svg
      viewBox="0 0 240 365"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} overflow-visible`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradMint} x1="0%" y1="0%" x2="20%" y2="100%">
          <stop offset="0%" stopColor={tone === 'light' ? '#DDF5EA' : '#8EDDBF'} />
          <stop offset="55%" stopColor={tone === 'light' ? '#8EDDBF' : '#2FB584'} />
          <stop offset="100%" stopColor="#F3E6B3" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={gradEmerald} x1="0%" y1="0%" x2="15%" y2="100%">
          <stop offset="0%" stopColor={tone === 'light' ? '#BBEBD6' : '#2FB584'} />
          <stop offset="55%" stopColor={tone === 'light' ? '#2FB584' : '#0F5C45'} />
          <stop offset="100%" stopColor="#8EDDBF" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={gradBlush} x1="0%" y1="0%" x2="20%" y2="100%">
          <stop offset="0%" stopColor="#F3E6B3" />
          <stop offset="52%" stopColor="#F6D6D9" />
          <stop offset="100%" stopColor="#BBEBD6" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Top Hanging Cord */}
      <motion.line
        x1="120"
        y1="0"
        x2="120"
        y2="28"
        stroke={strokeMain}
        strokeWidth="2"
        strokeDasharray="30"
        initial={animateDraw ? { strokeDashoffset: 30 } : false}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.45 }}
      />
      <circle cx="120" cy="24" r="4" fill={beadColor} />

      {/* Main Hoop */}
      <motion.circle
        cx="120"
        cy="104"
        r="76"
        stroke={strokeMain}
        strokeWidth="3.2"
        strokeDasharray="480"
        initial={animateDraw ? { strokeDashoffset: 480, opacity: 0.4 } : false}
        animate={{ strokeDashoffset: 0, opacity: 1 }}
        transition={drawTransition}
      />
      <motion.circle
        cx="120"
        cy="104"
        r="68"
        stroke={strokeSub}
        strokeWidth="1.2"
        strokeDasharray="4 4"
        initial={animateDraw ? { opacity: 0 } : false}
        animate={{ opacity: 0.78 }}
        transition={{ delay: animateDraw ? 0.35 : 0, duration: 0.55 }}
      />

      {/* Inner Spiderweb */}
      <motion.g
        stroke={strokeSub}
        strokeWidth="1.15"
        strokeOpacity="0.82"
        initial={animateDraw ? { opacity: 0, scale: 0.84 } : false}
        animate={{ opacity: 1, scale: 1 }}
        style={{ transformOrigin: '120px 104px' }}
        transition={{ delay: animateDraw ? 0.42 : 0, duration: 0.6 }}
      >
        <polygon points="120,36 168,56 188,104 168,152 120,172 72,152 52,104 72,56" />
        <polygon points="120,58 152,72 166,104 152,136 120,150 88,136 74,104 88,72" />
        <polygon points="120,78 138,86 146,104 138,122 120,130 102,122 94,104 102,86" />
        <line x1="120" y1="28" x2="120" y2="180" strokeOpacity="0.45" />
        <line x1="44" y1="104" x2="196" y2="104" strokeOpacity="0.45" />
        <line x1="66" y1="50" x2="174" y2="158" strokeOpacity="0.45" />
        <line x1="174" y1="50" x2="66" y2="158" strokeOpacity="0.45" />
      </motion.g>

      {/* Center Glowing Bead */}
      <motion.circle
        cx="120"
        cy="104"
        r="8"
        fill="#F3E6B3"
        stroke={strokeMain}
        strokeWidth="1.8"
        initial={animateDraw ? { scale: 0 } : false}
        animate={
          swayFeathers
            ? { scale: [1, 1.12, 1], opacity: [0.9, 1, 0.9] }
            : { scale: 1 }
        }
        transition={
          swayFeathers
            ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            : { delay: animateDraw ? 0.55 : 0, type: 'spring' }
        }
      />

      {/* ====== DOUBLE-JOINTED FLOWING STRANDS & REALISTIC FEATHERS ====== */}

      {/* Far-Left Delicate Silk Tassel Strand */}
      <g
        className={swayFeathers ? 'dc-cord-sway' : undefined}
        style={
          {
            transformOrigin: '56px 146px',
            '--dc-dur': '4.4s',
            '--dc-delay': '0.2s',
            '--dc-deg': '7deg',
          } as React.CSSProperties
        }
      >
        <path
          d="M56 146 Q49 178 46 212"
          stroke={strokeSub}
          strokeWidth="1.2"
          strokeOpacity="0.8"
          fill="none"
        />
        <circle cx="51" cy="176" r="3" fill="#F3E6B3" />
        <circle cx="48" cy="196" r="2.2" fill="#F6D6D9" />
        <g transform="translate(46 210)">
          <g
            className={swayFeathers ? 'dc-feather-flutter' : undefined}
            style={
              {
                transformOrigin: '0px 0px',
                '--dc-fdur': '4.4s',
                '--dc-fdelay': '0.55s',
                '--dc-fdeg': '9deg',
              } as React.CSSProperties
            }
          >
            <RealisticFeather gradId={gradBlush} quillColor={quillColor} scale={0.48} />
          </g>
        </g>
      </g>

      {/* Left Main Flowing Strand & Feather */}
      <g
        className={swayFeathers ? 'dc-cord-sway' : undefined}
        style={
          {
            transformOrigin: '78px 168px',
            '--dc-dur': '5.1s',
            '--dc-delay': '0s',
            '--dc-deg': '5.5deg',
          } as React.CSSProperties
        }
      >
        <path
          d="M78 168 Q71 200 68 230"
          stroke={strokeMain}
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="74" cy="192" r="4.8" fill={beadColor} />
        <circle cx="71" cy="212" r="3.4" fill="#8EDDBF" />
        <circle cx="69" cy="226" r="2.6" fill="#F3E6B3" />
        {/* Joint 2: Feather flutters & twists independently with natural breeze lag */}
        <g transform="translate(68 228)">
          <g
            className={swayFeathers ? 'dc-feather-flutter' : undefined}
            style={
              {
                transformOrigin: '0px 0px',
                '--dc-fdur': '5.1s',
                '--dc-fdelay': '0.42s',
                '--dc-fdeg': '8deg',
              } as React.CSSProperties
            }
          >
            <RealisticFeather gradId={gradMint} quillColor={quillColor} scale={0.86} />
          </g>
        </g>
      </g>

      {/* Center Long Hero Strand & Lush Feather + Flowing Silk Ribbon */}
      <g
        className={swayFeathers ? 'dc-cord-sway' : undefined}
        style={
          {
            transformOrigin: '120px 180px',
            '--dc-dur': '5.6s',
            '--dc-delay': '0.35s',
            '--dc-deg': '4.8deg',
          } as React.CSSProperties
        }
      >
        <path
          d="M120 180 Q117 215 120 248"
          stroke={strokeMain}
          strokeWidth="1.75"
          fill="none"
        />
        {/* Flowing delicate silk ribbon alongside center cord */}
        <path
          d="M120 182 Q132 212 124 242 Q117 268 126 292"
          stroke="#F3E6B3"
          strokeOpacity="0.42"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="119" cy="202" r="5.6" fill="#F3E6B3" />
        <circle cx="119" cy="223" r="4.2" fill="#2FB584" />
        <circle cx="120" cy="240" r="3.2" fill="#F6D6D9" />
        {/* Joint 2: Center Hero Feather */}
        <g transform="translate(120 245)">
          <g
            className={swayFeathers ? 'dc-feather-flutter' : undefined}
            style={
              {
                transformOrigin: '0px 0px',
                '--dc-fdur': '5.6s',
                '--dc-fdelay': '0.8s',
                '--dc-fdeg': '7.5deg',
              } as React.CSSProperties
            }
          >
            <RealisticFeather gradId={gradEmerald} quillColor={quillColor} scale={1.06} />
          </g>
        </g>
      </g>

      {/* Right Main Flowing Strand & Feather */}
      <g
        className={swayFeathers ? 'dc-cord-sway' : undefined}
        style={
          {
            transformOrigin: '162px 168px',
            '--dc-dur': '4.8s',
            '--dc-delay': '0.65s',
            '--dc-deg': '5.8deg',
          } as React.CSSProperties
        }
      >
        <path
          d="M162 168 Q169 200 172 230"
          stroke={strokeMain}
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="166" cy="192" r="4.8" fill="#F3E6B3" />
        <circle cx="169" cy="212" r="3.4" fill="#F6D6D9" />
        <circle cx="171" cy="226" r="2.6" fill="#8EDDBF" />
        {/* Joint 2: Right Feather (mirrored for organic symmetry) */}
        <g transform="translate(172 228)">
          <g
            className={swayFeathers ? 'dc-feather-flutter' : undefined}
            style={
              {
                transformOrigin: '0px 0px',
                '--dc-fdur': '4.8s',
                '--dc-fdelay': '1.05s',
                '--dc-fdeg': '8.2deg',
              } as React.CSSProperties
            }
          >
            <RealisticFeather gradId={gradBlush} quillColor={quillColor} scale={0.86} flip />
          </g>
        </g>
      </g>

      {/* Far-Right Delicate Silk Tassel Strand */}
      <g
        className={swayFeathers ? 'dc-cord-sway' : undefined}
        style={
          {
            transformOrigin: '184px 146px',
            '--dc-dur': '4.2s',
            '--dc-delay': '0.9s',
            '--dc-deg': '7.2deg',
          } as React.CSSProperties
        }
      >
        <path
          d="M184 146 Q191 178 194 212"
          stroke={strokeSub}
          strokeWidth="1.2"
          strokeOpacity="0.8"
          fill="none"
        />
        <circle cx="189" cy="176" r="3" fill="#8EDDBF" />
        <circle cx="192" cy="196" r="2.2" fill="#F3E6B3" />
        <g transform="translate(194 210)">
          <g
            className={swayFeathers ? 'dc-feather-flutter' : undefined}
            style={
              {
                transformOrigin: '0px 0px',
                '--dc-fdur': '4.2s',
                '--dc-fdelay': '1.25s',
                '--dc-fdeg': '9deg',
              } as React.CSSProperties
            }
          >
            <RealisticFeather gradId={gradMint} quillColor={quillColor} scale={0.48} flip />
          </g>
        </g>
      </g>
    </svg>
  );
}
