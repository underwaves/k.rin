'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/cn';
import { ButterflySvg } from '@/components/svg/ButterflySvg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'dark' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  withButterfly?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      withButterfly = false,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const [hovered, setHovered] = useState(false);

    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-emerald-600 text-white border border-emerald-500/40 hover:bg-emerald-500 hover:shadow-emerald-glow active:scale-[0.98]',
      secondary:
        'bg-mint-100 text-emerald-800 border border-mint-200 hover:bg-mint-200/80 hover:border-emerald-500/50 active:scale-[0.98]',
      outline:
        'bg-white/70 text-ink border border-mint-300 hover:bg-mint-50 hover:border-emerald-500 hover:shadow-emerald-soft active:scale-[0.98]',
      ghost:
        'bg-transparent text-ink border border-transparent hover:bg-mint-100/80 active:scale-[0.98]',
      dark:
        'bg-forest-900 text-mint-50 border border-mint-300/25 hover:bg-emerald-800 hover:shadow-emerald-glow active:scale-[0.98]',
      danger:
        'bg-rose-600 text-white border border-rose-500/40 hover:bg-rose-700 active:scale-[0.98]',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-xl',
      md: 'h-11 px-5 text-sm gap-2 rounded-2xl',
      lg: 'h-12 px-7 text-base gap-2.5 rounded-2xl',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          'group relative inline-flex items-center justify-center font-medium transition-all duration-300 disabled:pointer-events-none disabled:opacity-55',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && (
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
        {withButterfly && !disabled && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute -right-2 -top-2.5 transition-all duration-300',
              hovered ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
            )}
          >
            <ButterflySvg
              className="h-5 w-5 drop-shadow-sm"
              color={variant === 'primary' || variant === 'dark' ? '#F3E6B3' : '#2FB584'}
              accent="#F6D6D9"
              flutter={hovered}
            />
          </span>
        )}
      </button>
    );
  }
);
Button.displayName = 'Button';
