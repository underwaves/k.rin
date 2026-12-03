import React from 'react';

interface CornerWebSvgProps {
  className?: string;
}

export function CornerWebSvg({ className = 'w-14 h-14' }: CornerWebSvgProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45">
        <line x1="0" y1="0" x2="78" y2="0" />
        <line x1="0" y1="0" x2="68" y2="38" />
        <line x1="0" y1="0" x2="38" y2="68" />
        <line x1="0" y1="0" x2="0" y2="78" />
        <path d="M24 0 Q20 20 0 24" />
        <path d="M46 0 Q38 38 0 46" />
        <path d="M68 0 Q54 54 0 68" />
      </g>
    </svg>
  );
}
