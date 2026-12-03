import React from 'react';

interface SeigaihaDividerProps {
  className?: string;
  variant?: 'wave' | 'vine';
}

export function SeigaihaDivider({
  className = '',
  variant = 'wave',
}: SeigaihaDividerProps) {
  if (variant === 'vine') {
    return (
      <div className={`my-2 flex w-full items-center justify-center overflow-hidden ${className}`} aria-hidden="true">
        <svg viewBox="0 0 1200 44" className="h-9 w-full max-w-5xl" fill="none">
          <path
            d="M20 22 Q160 6 300 22 T580 22 T860 22 T1180 22"
            stroke="#8EDDBF"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />
          <g fill="#2FB584" fillOpacity="0.45">
            <ellipse cx="180" cy="14" rx="10" ry="4" transform="rotate(-18 180 14)" />
            <ellipse cx="360" cy="29" rx="10" ry="4" transform="rotate(16 360 29)" />
            <ellipse cx="840" cy="15" rx="10" ry="4" transform="rotate(-14 840 15)" />
            <ellipse cx="1020" cy="29" rx="10" ry="4" transform="rotate(18 1020 29)" />
          </g>
          {/* Center Tiny Dreamcatcher Diamond */}
          <g transform="translate(600 22)">
            <circle r="13" fill="#F2FBF7" stroke="#2FB584" strokeWidth="1.5" />
            <circle r="4" fill="#F3E6B3" stroke="#0F5C45" strokeWidth="1" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={`w-full overflow-hidden py-1 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 40" className="h-8 w-full" preserveAspectRatio="none" fill="none">
        <defs>
          <pattern id="seigaiha-wave" width="80" height="40" patternUnits="userSpaceOnUse">
            <path d="M0 40 A40 40 0 0 1 80 40" stroke="#8EDDBF" strokeOpacity="0.55" strokeWidth="1.2" />
            <path d="M12 40 A28 28 0 0 1 68 40" stroke="#2FB584" strokeOpacity="0.35" strokeWidth="1.1" />
            <path d="M24 40 A16 16 0 0 1 56 40" stroke="#8EDDBF" strokeOpacity="0.4" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1200" height="40" fill="url(#seigaiha-wave)" />
      </svg>
    </div>
  );
}
