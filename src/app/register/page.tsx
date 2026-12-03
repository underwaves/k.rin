'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { Button } from '@/components/ui/Button';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { evaluatePasswordStrength } from '@/lib/security';
import { strongPasswordSchema } from '@/lib/validation';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError(null);

    if (fullName.trim().length < 2) {
      setError('กรุณากรอกชื่อ-นามสกุล หรือชื่อเรียกอย่างน้อย 2 ตัวอักษร');
      return;
    }

    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (cleanPhone && !/^0\d{9}$/.test(cleanPhone)) {
      setError('เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลักขึ้นต้นด้วย 0');
      return;
    }

    const pwCheck = strongPasswordSchema.safeParse(password);
    if (!pwCheck.success) {
      setError(pwCheck.error.issues[0]?.message || 'รหัสผ่านไม่ผ่านเกณฑ์ความปลอดภัย');
      return;
    }

    if (password !== confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    setLoading(true);
    const res = await signUp(email.trim(), password, fullName.trim(), cleanPhone);
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    showToast('สมัครสมาชิกสำเร็จแล้ว! ยินดีต้อนรับสู่ Suichou');
    router.push('/account');
  };

  const strengthColor =
    strength.score <= 1
      ? 'bg-rose-500'
      : strength.score === 2
        ? 'bg-amber-400'
        : strength.score === 3
          ? 'bg-emerald-500'
          : 'bg-emerald-600';

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="shoji-frame glass-card grid w-full overflow-hidden rounded-4xl lg:grid-cols-12">
        {/* Left Mascot Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-forest-950 via-forest-900 to-emerald-800 p-8 text-mint-50 lg:col-span-5 lg:flex">
          <div className="relative z-10 flex items-center gap-2.5">
            <HankoStamp char="縁" tone="blush" size="sm" />
            <span className="font-jp text-xs tracking-[0.28em] text-gold-glow">
              SUICHOU MEMBERSHIP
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
          <div className="relative z-10 space-y-2.5">
            <h2 className="font-serif text-2xl font-bold">เข้าร่วมเป็นนักสะสมความฝัน</h2>
            <ul className="space-y-1.5 text-xs text-mint-200/90">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-gold-glow" />
                <span>สมัครง่ายใช้งานได้ทันที บันทึกบน Cloudflare D1</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-gold-glow" />
                <span>ดาวน์โหลด Wallpaper แจกฟรีและของสะสมดิจิทัล</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-gold-glow" />
                <span>บันทึกที่อยู่และติดตามสถานะพัสดุทุกขั้นตอน</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          <p className="font-jp text-xs tracking-[0.25em] text-emerald-800/75">会員登録</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">สมัครสมาชิก</h1>
          <p className="mt-1.5 text-sm text-ink/70">
            มีบัญชีอยู่แล้วใช่ไหม?{' '}
            <Link href="/login" className="font-semibold text-emerald-700 hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-rose-200 bg-blush/60 px-4 py-3 text-sm text-rose-900"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="regName" className="mb-1.5 block text-xs font-semibold text-emerald-800">
                  ชื่อ-นามสกุล หรือชื่อเรียก *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                  <input
                    id="regName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="เช่น มินตรา แสงจันทร์"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="regPhone" className="mb-1.5 block text-xs font-semibold text-emerald-800">
                  เบอร์โทรศัพท์ (ไม่บังคับ)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                  <input
                    id="regPhone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812345678"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="regEmail" className="mb-1.5 block text-xs font-semibold text-emerald-800">
                อีเมล *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                <input
                  id="regEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="regPassword" className="mb-1.5 block text-xs font-semibold text-emerald-800">
                  รหัสผ่าน (≥ 8 ตัว อักษร+ตัวเลข) *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                  <input
                    id="regPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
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

              <div>
                <label htmlFor="regConfirm" className="mb-1.5 block text-xs font-semibold text-emerald-800">
                  ยืนยันรหัสผ่าน *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                  <input
                    id="regConfirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-11 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700 dark:text-mint-200/70 dark:hover:text-mint-50"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Real-time Password Strength Meter */}
            {password.length > 0 && (
              <div className="rounded-2xl border border-mint-200 bg-mint-50/70 p-3.5 text-xs dark:border-emerald-500/30 dark:bg-[#071D18]/85">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-ink/80">ความปลอดภัยของรหัสผ่าน</span>
                  <span className="font-semibold text-emerald-800 dark:text-gold-glow">
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= bar
                          ? strengthColor
                          : 'bg-mint-200/70 dark:bg-emerald-500/20'
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink/70">
                  <span
                    className={
                      strength.checks.minLength
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {strength.checks.minLength ? '✓' : '•'} อย่างน้อย 8 ตัวอักษร
                  </span>
                  <span
                    className={
                      strength.checks.hasLetter
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {strength.checks.hasLetter ? '✓' : '•'} มีตัวอักษร A-Z
                  </span>
                  <span
                    className={
                      strength.checks.hasNumber
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {strength.checks.hasNumber ? '✓' : '•'} มีตัวเลข 0-9
                  </span>
                  <span
                    className={
                      strength.checks.hasUpperOrSymbol
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : ''
                    }
                  >
                    {strength.checks.hasUpperOrSymbol ? '✓' : '•'} ตัวพิมพ์ใหญ่หรือสัญลักษณ์
                  </span>
                </div>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" withButterfly loading={loading}>
              <ShieldCheck className="h-4 w-4" />
              สมัครสมาชิก
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
