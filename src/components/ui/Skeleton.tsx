import React from 'react';
import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-2xl bg-gradient-to-r from-mint-100 via-mint-200/70 to-mint-100',
        className
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="glass-card overflow-hidden rounded-3xl p-3">
      <Skeleton className="aspect-square w-full rounded-2xl" />
      <div className="mt-4 space-y-2.5 px-1 pb-2">
        <Skeleton className="h-4 w-20 rounded-full" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
