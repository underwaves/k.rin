'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import type { Order, Product, ShippingAddress } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import {
  ORDER_STATUS_META,
  ORDER_TIMELINE_STEPS,
  formatPrice,
  formatThaiDateTime,
} from '@/lib/format';
import {
  profileUpdateSchema,
  shippingAddressSchema,
  strongPasswordSchema,
} from '@/lib/validation';
import { evaluatePasswordStrength } from '@/lib/security';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface AccountClientProps {
  initialOrders: Order[];
  digitalProducts: Product[];
}

export function AccountClient({ initialOrders, digitalProducts }: AccountClientProps) {
  const {
    user,
    loading,
    signOut,
    signOutAllDevices,
    updateSavedAddresses,
    updateProfile,
    changePassword,
  } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'orders' | 'profile' | 'addresses' | 'downloads'>('orders');

  // Profile & Security state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  // Saved addresses state
  const [addingAddr, setAddingAddr] = useState(false);
  const [newAddr, setNewAddr] = useState<ShippingAddress>({
    label: 'บ้านพัก',
    full_name: '',
    phone: '',
    address_line: '',
    subdistrict: '',
    district: '',
    province: '',
    postal_code: '',
  });

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || '');
    setPhone(user.phone || '');
  }, [user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-ink/70">
        กำลังโหลดข้อมูลบัญชีของคุณ...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="shoji-frame glass-card rounded-4xl p-9">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-gold-glow">
            <User className="h-6 w-6" />
          </span>
          <h1 className="font-serif text-2xl font-bold text-ink">เข้าสู่ระบบเพื่อดูบัญชีของคุณ</h1>
          <p className="mt-2 text-sm text-ink/75">
            ตรวจสอบสถานะออเดอร์ เลขพัสดุ จัดการความปลอดภัย ที่อยู่จัดส่ง และดาวน์โหลดไฟล์ Wallpaper แจกฟรีได้ที่นี่
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login?redirect=/account">
              <Button size="lg" withButterfly>
                เข้าสู่ระบบ
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline">
                สมัครสมาชิก (OTP)
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const copyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`คัดลอกเลขพัสดุ ${code} แล้ว`);
    } catch {
      showToast('ไม่สามารถคัดลอกได้', 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileUpdateSchema.safeParse({ full_name: fullName, phone });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'ข้อมูลโปรไฟล์ไม่ถูกต้อง', 'error');
      return;
    }
    setSavingProfile(true);
    const res = await updateProfile(parsed.data.full_name, parsed.data.phone);
    setSavingProfile(false);
    if (res.error) {
      showToast(res.error, 'error');
      return;
    }
    showToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    if (!currentPassword) {
      showToast('กรุณากรอกรหัสผ่านปัจจุบันเพื่อยืนยันตัวตน', 'error');
      return;
    }
    const pwCheck = strongPasswordSchema.safeParse(newPassword);
    if (!pwCheck.success) {
      showToast(pwCheck.error.issues[0]?.message || 'รหัสผ่านใหม่ไม่ผ่านเกณฑ์ความปลอดภัย', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน', 'error');
      return;
    }
    setChangingPw(true);
    const res = await changePassword(currentPassword, newPassword);
    setChangingPw(false);
    if (res.error) {
      showToast(res.error, 'error');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว');
  };

  const handleSaveAddress = async () => {
    const parsed = shippingAddressSchema.safeParse(newAddr);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'กรุณากรอกข้อมูลที่อยู่ให้ครบถ้วน', 'error');
      return;
    }
    const created: ShippingAddress = {
      ...parsed.data,
      id: 'addr-' + Date.now(),
      label: newAddr.label || parsed.data.province,
      is_default: user.saved_addresses.length === 0,
    };
    await updateSavedAddresses([...user.saved_addresses, created]);
    setAddingAddr(false);
    setNewAddr({
      label: 'ที่อยู่ใหม่',
      full_name: '',
      phone: '',
      address_line: '',
      subdistrict: '',
      district: '',
      province: '',
      postal_code: '',
    });
    showToast('บันทึกที่อยู่จัดส่งเรียบร้อยแล้ว');
  };

  const handleDeleteAddress = async (id?: string) => {
    const next = user.saved_addresses.filter((a) => a.id !== id);
    await updateSavedAddresses(next);
    showToast('ลบที่อยู่เรียบร้อยแล้ว');
  };

  const handleDownloadDigital = async (product: Product) => {
    try {
      const res = await fetch(`/api/downloads/${product.id}`);
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'ไม่สามารถดาวน์โหลดไฟล์ได้', 'error');
        return;
      }
      const a = document.createElement('a');
      a.href = data.url;
      a.download = data.fileName || `${product.slug}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`กำลังดาวน์โหลด "${product.title}"`);
    } catch {
      showToast('เกิดข้อผิดพลาดในการดาวน์โหลด', 'error');
    }
  };

  const unlockedDigital = digitalProducts.filter((p) => {
    if (p.zone === 'giveaway' && p.price === 0) return true;
    return initialOrders.some(
      (o) =>
        o.status !== 'cancelled' &&
        o.items.some((item) => item.product_id === p.id)
    );
  });

  const pwStrength = evaluatePasswordStrength(newPassword);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Profile Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-4xl border border-emerald-500/25 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-6 text-mint-50 shadow-emerald-soft sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/30 font-serif text-2xl font-bold text-gold-glow">
            {(user.full_name || user.email).charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl font-bold">
                {user.full_name || 'สมาชิก Suichou'}
              </h1>
              {user.email_verified !== false && (
                <span className="inline-flex items-center gap-1 rounded-full border border-gold-glow/40 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-gold-glow">
                  <CheckCircle2 className="h-3 w-3" />
                  ยืนยันอีเมล OTP แล้ว
                </span>
              )}
            </div>
            <p className="text-sm text-mint-200/85">{user.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {user.role === 'admin' && (
            <Link href="/admin">
              <Button variant="primary" size="sm">
                <ShieldCheck className="h-4 w-4" />
                เข้าสู่หลังบ้านแอดมิน
              </Button>
            </Link>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut()}
            className="border-mint-300/30 bg-white/10 text-mint-50 hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" />
            ออกจากระบบ
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { key: 'orders', label: `ประวัติออเดอร์ (${initialOrders.length})`, icon: Package },
          { key: 'profile', label: 'โปรไฟล์ & ความปลอดภัย', icon: ShieldCheck },
          {
            key: 'addresses',
            label: `ที่อยู่ที่บันทึกไว้ (${user.saved_addresses.length})`,
            icon: MapPin,
          },
          {
            key: 'downloads',
            label: `ไฟล์ดาวน์โหลด (${unlockedDigital.length})`,
            icon: Download,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-emerald-soft'
                  : 'border-mint-200 bg-white/85 text-ink hover:border-emerald-500 hover:bg-mint-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-5">
          {initialOrders.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center">
              <Package className="mx-auto mb-3 h-10 w-10 text-emerald-600/70" />
              <p className="font-serif text-lg font-semibold text-ink">ยังไม่มีประวัติคำสั่งซื้อ</p>
              <Link href="/shop" className="mt-4 inline-block">
                <Button withButterfly>เริ่มเลือกชมสินค้า</Button>
              </Link>
            </div>
          ) : (
            initialOrders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              return (
                <article key={order.id} className="glass-card rounded-3xl p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-mint-200 pb-4">
                    <div>
                      <p className="text-xs text-ink/65">
                        สั่งซื้อเมื่อ {formatThaiDateTime(order.created_at)}
                      </p>
                      <h2 className="mt-0.5 font-serif text-lg font-bold text-ink">
                        ออเดอร์ #{order.order_number}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={statusMeta.badgeClass}>{statusMeta.label}</Badge>
                      <span className="font-serif text-lg font-bold text-emerald-800">
                        {formatPrice(order.total_amount)}
                      </span>
                    </div>
                  </div>

                  {order.status !== 'cancelled' ? (
                    <div className="my-5">
                      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
                        {ORDER_TIMELINE_STEPS.map((st, i) => {
                          const reached = statusMeta.step >= i;
                          return (
                            <li key={st} className="flex flex-col items-center text-center">
                              <span
                                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                                  reached
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'border border-mint-200 bg-mint-50 text-ink/40'
                                }`}
                              >
                                {reached ? <Check className="h-3.5 w-3.5" /> : i + 1}
                              </span>
                              <span
                                className={`mt-1.5 text-[10px] leading-tight sm:text-xs ${
                                  reached ? 'font-semibold text-emerald-800' : 'text-ink/45'
                                }`}
                              >
                                {ORDER_STATUS_META[st].label}
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ) : (
                    <p className="my-4 rounded-2xl bg-blush/50 px-4 py-2.5 text-xs text-rose-900">
                      คำสั่งซื้อนี้ถูกยกเลิกแล้ว หากมีข้อสงสัยกรุณาติดต่อทีมงาน
                    </p>
                  )}

                  {order.tracking_number && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-mint-100/70 px-4 py-3 text-xs sm:text-sm">
                      <div>
                        <span className="text-emerald-800/80">
                          เลขพัสดุ ({order.shipping_carrier || 'ขนส่ง'}):{' '}
                        </span>
                        <strong className="font-mono text-forest-900">
                          {order.tracking_number}
                        </strong>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyTracking(order.tracking_number!)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        คัดลอกเลขพัสดุ
                      </Button>
                    </div>
                  )}

                  <ul className="space-y-2.5">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 p-2.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-mint-100">
                            <Image
                              src={item.product_image || '/artworks/prod-preorder-standee.svg'}
                              alt={item.product_title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-ink">{item.product_title}</p>
                            <p className="text-xs text-ink/60">
                              × {item.quantity}{' '}
                              {item.variant_label ? `• ${item.variant_label}` : ''}
                            </p>
                          </div>
                        </div>
                        <span className="font-medium text-emerald-800">
                          {formatPrice(item.unit_price * item.quantity, item.zone)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB: PROFILE & SECURITY */}
      {tab === 'profile' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Edit Personal Info */}
          <form onSubmit={handleSaveProfile} className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800">
              <User className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">ข้อมูลส่วนตัว</h2>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">อีเมลบัญชี</label>
              <input
                disabled
                value={user.email}
                className="h-10 w-full rounded-xl border border-mint-200 bg-mint-50 px-3 text-sm opacity-75"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ชื่อ-นามสกุล หรือชื่อเรียก
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                เบอร์โทรศัพท์ (10 หลัก)
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="0891234567"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <Button type="submit" loading={savingProfile}>
              <Save className="h-4 w-4" />
              บันทึกโปรไฟล์
            </Button>
          </form>

          {/* Change Password & Session Security */}
          <div className="space-y-6">
            <form onSubmit={handleChangePassword} className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-800">
                <KeyRound className="h-5 w-5" />
                <h2 className="font-serif text-lg font-bold text-ink">เปลี่ยนรหัสผ่าน</h2>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  รหัสผ่านปัจจุบัน *
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white pl-3 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={showCurrentPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700 dark:text-mint-200/70 dark:hover:text-mint-50"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  รหัสผ่านใหม่ (≥ 8 ตัว อักษร+ตัวเลข) *
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white pl-3 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700 dark:text-mint-200/70 dark:hover:text-mint-50"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {newPassword.length > 0 && (
                  <p className="mt-1 text-xs text-emerald-800">
                    ระดับความปลอดภัย: <strong>{pwStrength.label}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  ยืนยันรหัสผ่านใหม่ *
                </label>
                <div className="relative">
                  <input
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
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white pl-3 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700 dark:text-mint-200/70 dark:hover:text-mint-50"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="dark" loading={changingPw}>
                อัปเดตรหัสผ่านใหม่
              </Button>
            </form>

            <div className="glass-card rounded-3xl p-6">
              <h3 className="font-serif text-base font-bold text-ink">
                ความปลอดภัยของเซสชันการเข้าสู่ระบบ
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink/70">
                หากสงสัยว่ามีอุปกรณ์อื่นเข้าถึงบัญชีของคุณ สามารถสั่งออกจากระบบพร้อมกันทุกอุปกรณ์ได้ทันที
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={async () => {
                  await signOutAllDevices();
                  showToast('ออกจากระบบทุกอุปกรณ์เรียบร้อยแล้ว', 'info');
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
                ออกจากระบบทุกอุปกรณ์
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SAVED ADDRESSES */}
      {tab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setAddingAddr((v) => !v)}>
              <Plus className="h-4 w-4" />
              {addingAddr ? 'ยกเลิก' : 'เพิ่มที่อยู่ใหม่'}
            </Button>
          </div>

          {addingAddr && (
            <div className="glass-card rounded-3xl p-6">
              <h3 className="mb-4 font-serif text-lg font-bold text-ink">เพิ่มที่อยู่จัดส่ง</h3>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <input
                  placeholder="ชื่อเรียกที่อยู่ (เช่น บ้าน / ที่ทำงาน)"
                  value={newAddr.label || ''}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="ชื่อ-นามสกุลผู้รับ *"
                  value={newAddr.full_name}
                  onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="เบอร์โทร 10 หลัก *"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="บ้านเลขที่ / ซอย / ถนน *"
                  value={newAddr.address_line}
                  onChange={(e) => setNewAddr({ ...newAddr, address_line: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="ตำบล / แขวง *"
                  value={newAddr.subdistrict}
                  onChange={(e) => setNewAddr({ ...newAddr, subdistrict: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="อำเภอ / เขต *"
                  value={newAddr.district}
                  onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="จังหวัด *"
                  value={newAddr.province}
                  onChange={(e) => setNewAddr({ ...newAddr, province: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
                <input
                  placeholder="รหัสไปรษณีย์ 5 หลัก *"
                  maxLength={5}
                  value={newAddr.postal_code}
                  onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })}
                  className="h-10 rounded-xl border border-mint-200 bg-white px-3.5 text-sm"
                />
              </div>
              <Button className="mt-4" onClick={handleSaveAddress}>
                บันทึกที่อยู่
              </Button>
            </div>
          )}

          {user.saved_addresses.length === 0 ? (
            <div className="glass-card rounded-3xl p-10 text-center text-sm text-ink/70">
              ยังไม่มีที่อยู่ที่บันทึกไว้ กดปุ่ม &quot;เพิ่มที่อยู่ใหม่&quot; ด้านบนเพื่อบันทึกไว้ใช้ครั้งถัดไป
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {user.saved_addresses.map((a, idx) => (
                <div key={a.id || idx} className="glass-card rounded-3xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-mint-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        {a.label || 'ที่อยู่จัดส่ง'}
                      </span>
                      <p className="mt-2 font-serif font-semibold text-ink">{a.full_name}</p>
                      <p className="text-xs text-emerald-800">{a.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(a.id)}
                      aria-label="ลบที่อยู่"
                      className="rounded-xl p-1.5 text-ink/45 hover:bg-blush/50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink/75">
                    {a.address_line} ต.{a.subdistrict} อ.{a.district} จ.{a.province}{' '}
                    {a.postal_code}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: DIGITAL DOWNLOADS */}
      {tab === 'downloads' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {unlockedDigital.map((product) => (
            <div key={product.id} className="glass-card flex flex-col justify-between rounded-3xl p-4">
              <div className="flex items-center gap-3.5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-mint-100">
                  <Image
                    src={product.images?.[0]?.url || '/artworks/prod-giveaway-wallpaper.svg'}
                    alt={product.title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 font-serif text-sm font-bold text-ink">
                    {product.title}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800">
                    {product.zone === 'giveaway' ? 'ของแจกฟรีสำหรับสมาชิก' : 'สิทธิ์ดาวน์โหลดจากออเดอร์'}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => handleDownloadDigital(product)}
              >
                <Download className="h-3.5 w-3.5" />
                ดาวน์โหลดไฟล์
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
