import React from 'react';

interface HankoStampProps {
  char?: string;
  tone?: 'blush' | 'emerald';
  size?: 'sm' | 'md';
  className?: string;
}

export function HankoStamp({
  char = '夢',
  tone = 'blush',
  size = 'sm',
  className = '',
}: HankoStampProps) {
  const dimensions = size === 'sm' ? 'h-8 w-8 text-sm' : 'h-11 w-11 text-lg';
  const palette =
    tone === 'blush'
      ? 'border-rose-400/70 bg-blush/50 text-rose-800'
      : 'border-emerald-600/70 bg-mint-100/80 text-emerald-800';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex select-none items-center justify-center rounded-lg border-2 font-jp font-bold leading-none shadow-sm ${dimensions} ${palette} ${className}`}
    >
      {char}
    </span>
  );
}
