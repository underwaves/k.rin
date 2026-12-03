'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App error boundary:', error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="shoji-frame glass-card rounded-4xl p-8">
        <p className="font-jp text-xs tracking-[0.28em] text-rose-700">ERROR</p>
        <h1 className="mt-2 font-serif text-2xl font-bold text-ink">
          เกิดข้อผิดพลาดชั่วคราวในผืนป่า
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">
          ขออภัยในความไม่สะดวก ระบบไม่สามารถแสดงหน้านี้ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => reset()}>ลองโหลดใหม่อีกครั้ง</Button>
          <Link href="/">
            <Button variant="outline">กลับสู่หน้าแรก</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
