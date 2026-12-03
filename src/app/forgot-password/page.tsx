'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
      <div className="shoji-frame glass-card w-full rounded-4xl p-7 text-center sm:p-9">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-gold-glow">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <p className="font-jp text-xs tracking-[0.25em] text-emerald-800/75">パスワード再設定</p>
        <h1 className="mt-1 font-serif text-2xl font-bold text-ink">ลืมรหัสผ่านใช่ไหม?</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink/75">
          เพื่อความปลอดภัยของบัญชีสมาชิก กรุณาติดต่อทีมงานร้าน <strong>Suichou</strong>{' '}
          พร้อมแจ้งอีเมลที่ใช้สมัคร เพื่อให้แอดมินช่วยตรวจสอบและรีเซ็ตรหัสผ่านให้ครับ
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link href="/contact">
            <Button size="lg" className="w-full" withButterfly>
              <MessageCircle className="h-4 w-4" />
              ติดต่อทีมงาน Suichou
            </Button>
          </Link>
          <Link
            href="/login"
            className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    </div>
  );
}
