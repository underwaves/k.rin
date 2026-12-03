'use client';

import React, { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { Button } from '@/components/ui/Button';
import { HankoStamp } from '@/components/svg/HankoStamp';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';
  const { signIn } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowPassword(false);
    setError(null);
    if (!email.trim() || !password) {
      setError('กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน');
      return;
    }
    setLoading(true);
    const res = await signIn(email.trim(), password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    showToast('ยินดีต้อนรับกลับสู่ร้าน Suichou');
    router.push(redirect);
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="shoji-frame glass-card grid w-full overflow-hidden rounded-4xl lg:grid-cols-12">
        {/* Left Atmospheric Mascot Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-forest-950 via-forest-900 to-emerald-800 p-8 text-mint-50 lg:col-span-5 lg:flex">
          <div className="relative z-10 flex items-center gap-2.5">
            <HankoStamp char="夢" tone="blush" size="sm" />
            <span className="font-jp text-xs tracking-[0.28em] text-gold-glow">
              DREAMCATCHER ATELIER
            </span>
          </div>
          <div className="relative z-10 my-5 aspect-[3/4] w-full overflow-hidden rounded-3xl border border-mint-200/30 shadow-emerald-hover">
            <Image
              src="/images/mascot.jpg"
              alt="มาสคอตร้าน Suichou"
              fill
              sizes="320px"
              className="object-cover object-top"
            />
          </div>
          <div className="relative z-10">
            <h2 className="font-serif text-2xl font-bold">ยินดีต้อนรับกลับมา</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-mint-200/85">
              เข้าสู่ระบบเพื่อติดตามออเดอร์ รับเลขพัสดุ และดาวน์โหลด Wallpaper จากร้าน Suichou
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          <p className="font-jp text-xs tracking-[0.25em] text-emerald-800/75">ログイン</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">เข้าสู่ระบบ</h1>
          <p className="mt-1.5 text-sm text-ink/70">
            ยังไม่มีบัญชีใช่ไหม?{' '}
            <Link href="/register" className="font-semibold text-emerald-700 hover:underline">
              สมัครสมาชิกใหม่
            </Link>
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-rose-200 bg-blush/60 px-4 py-3 text-sm text-rose-900"
            >
              {error}
            </div>
          )}

          <form onSubmit={handlePasswordLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-emerald-800">
                อีเมล
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold text-emerald-800">
                  รหัสผ่าน
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-emerald-700 hover:underline"
                >
                  ลืมรหัสผ่าน?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-11 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700 dark:text-mint-200/70 dark:hover:text-mint-50"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" withButterfly loading={loading}>
              เข้าสู่ระบบ
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-ink/60">
          กำลังโหลดหน้าเข้าสู่ระบบ...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
