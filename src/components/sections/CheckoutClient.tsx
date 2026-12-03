'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ImagePlus,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { PaymentSettings, ShippingAddress } from '@/types/database';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { shippingAddressSchema, validateUploadFile } from '@/lib/validation';
import { formatPrice, ZONE_META } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { HankoStamp } from '@/components/svg/HankoStamp';

interface CheckoutClientProps {
  paymentSettings: PaymentSettings;
}

const STEPS = [
  { id: 1, title: 'ตะกร้าสินค้า', icon: ShoppingBag },
  { id: 2, title: 'ข้อมูลจัดส่ง', icon: MapPin },
  { id: 3, title: 'ชำระเงินและแนบสลิป', icon: CreditCard },
];

export function CheckoutClient({ paymentSettings }: CheckoutClientProps) {
  const {
    items,
    subtotal,
    hasPhysicalItems,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { user, updateSavedAddresses } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);
  const [address, setAddress] = useState<ShippingAddress>({
    full_name: '',
    phone: '',
    address_line: '',
    subdistrict: '',
    district: '',
    province: '',
    postal_code: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Slip upload state
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Completed Order State
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    total: number;
  } | null>(null);
  const initializedAddressUser = useRef<string | null>(null);
  const addressRef = useRef(address);
  addressRef.current = address;

  useEffect(() => {
    if (!user) {
      initializedAddressUser.current = null;
      return;
    }
    if (initializedAddressUser.current === user.id) return;
    initializedAddressUser.current = user.id;
    setEmail((prev) => prev || user.email);
    const defaultAddr =
      user.saved_addresses.find((a) => a.is_default) || user.saved_addresses[0];
    if (defaultAddr && !addressRef.current.full_name) {
      setAddress({
        full_name: defaultAddr.full_name,
        phone: defaultAddr.phone,
        address_line: defaultAddr.address_line,
        subdistrict: defaultAddr.subdistrict,
        district: defaultAddr.district,
        province: defaultAddr.province,
        postal_code: defaultAddr.postal_code,
      });
    } else if (!addressRef.current.full_name && user.full_name) {
      setAddress((prev) => ({
        ...prev,
        full_name: user.full_name,
        phone: user.phone || prev.phone,
      }));
    }
  }, [user]);

  const shippingFee = !hasPhysicalItems
    ? 0
    : subtotal >= paymentSettings.free_shipping_threshold && subtotal > 0
      ? 0
      : paymentSettings.shipping_fee;
  const totalAmount = subtotal + shippingFee;
  const requiresSlip = totalAmount > 0;

  const activeSteps = hasPhysicalItems
    ? [
        { id: 1 as const, stepNum: 1, title: 'ตะกร้าสินค้า', icon: ShoppingBag },
        { id: 2 as const, stepNum: 2, title: 'ข้อมูลจัดส่ง', icon: MapPin },
        { id: 3 as const, stepNum: 3, title: 'ชำระเงินและแนบสลิป', icon: CreditCard },
      ]
    : [
        { id: 1 as const, stepNum: 1, title: 'ตะกร้าสินค้า', icon: ShoppingBag },
        { id: 3 as const, stepNum: 2, title: 'ชำระเงินและรับไฟล์', icon: CreditCard },
      ];

  const validateStep2 = (): boolean => {
    if (!hasPhysicalItems) {
      setErrors({});
      return true;
    }
    const parsed = shippingAddressSchema.safeParse(address);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      showToast('กรุณาตรวจสอบข้อมูลจัดส่งให้ครบถ้วนและถูกต้อง', 'error');
      return false;
    }
    setErrors({});
    setAddress(parsed.data);
    return true;
  };

  const handleSelectSlip = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateUploadFile(file, 'slips');
    if (validationErr) {
      showToast(validationErr, 'error');
      return;
    }
    setSlipFile(file);
    const reader = new FileReader();
    reader.onload = () => setSlipPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const copyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText(paymentSettings.account_number);
      showToast(`คัดลอกเลขบัญชี ${paymentSettings.account_number} แล้ว`);
    } catch {
      showToast('ไม่สามารถคัดลอกได้ กรุณาคัดลอกด้วยตนเอง', 'error');
    }
  };

  const handleSubmitOrder = async () => {
    if (hasPhysicalItems && !validateStep2()) {
      setStep(2);
      return;
    }
    if (requiresSlip && !slipFile) {
      showToast('กรุณาอัปโหลดสลิปโอนเงินก่อนยืนยันคำสั่งซื้อ', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let slipStoragePath: string | undefined;
      let slipPreviewUrl: string | undefined;

      if (slipFile) {
        const formData = new FormData();
        formData.append('file', slipFile);
        formData.append('bucket', 'slips');
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) {
          showToast(uploadJson.error || 'อัปโหลดสลิปไม่สำเร็จ', 'error');
          setSubmitting(false);
          return;
        }
        slipStoragePath = uploadJson.path;
        slipPreviewUrl = uploadJson.previewUrl || slipPreview || undefined;
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: address.full_name || user?.full_name || '',
          customer_email: email || user?.email || '',
          customer_phone: address.phone || user?.phone || '',
          shipping_address: hasPhysicalItems ? address : null,
          note,
          slip_storage_path: slipStoragePath,
          slip_preview_url: slipPreviewUrl,
          items: items.map((i) => ({
            productId: i.productId,
            title: i.title,
            image: i.image,
            zone: i.zone,
            variant: i.variant,
            quantity: i.quantity,
            price: i.price,
            isDigital: i.isDigital,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'ไม่สามารถสร้างคำสั่งซื้อได้', 'error');
        setSubmitting(false);
        return;
      }

      // Save address for logged-in customer if requested (only for physical orders)
      if (hasPhysicalItems && user && saveAddress) {
        const exists = user.saved_addresses.some(
          (a) =>
            a.address_line === address.address_line &&
            a.postal_code === address.postal_code
        );
        if (!exists) {
          await updateSavedAddresses([
            ...user.saved_addresses,
            {
              ...address,
              id: 'addr-' + Date.now(),
              label: `ที่อยู่จัดส่ง (${address.province})`,
              is_default: user.saved_addresses.length === 0,
            },
          ]);
        }
      }

      setCompletedOrder({
        orderNumber: data.order.order_number,
        total: data.order.total_amount,
      });
      clearCart();
      showToast('ยืนยันคำสั่งซื้อสำเร็จแล้ว ขอบคุณที่อุดหนุน Suichou นะ');
    } catch {
      showToast('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Thank You Screen
  if (completedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="shoji-frame glass-card rounded-4xl p-8 text-center sm:p-12">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-600 text-white shadow-emerald-glow">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <HankoStamp char="縁" tone="blush" size="sm" />
            <span className="font-jp text-xs tracking-[0.25em] text-emerald-800">
              THANK YOU FOR YOUR ORDER
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold text-ink">
            ได้รับคำสั่งซื้อของคุณแล้ว
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/75">
            ขอบพระคุณที่ร่วมเดินทางกับร้าน Suichou ทีมงานจะตรวจสอบสลิปและอัปเดตสถานะภายใน 24 ชั่วโมง
          </p>

          <div className="mt-6 rounded-3xl border border-mint-200 bg-mint-100/60 p-5">
            <p className="text-xs text-emerald-800/80">หมายเลขออเดอร์ของคุณ</p>
            <p className="mt-1 font-serif text-2xl font-bold tracking-wide text-forest-900">
              {completedOrder.orderNumber}
            </p>
            <p className="mt-2 text-sm text-ink/80">
              ยอดสุทธิ: <strong className="text-emerald-800">{formatPrice(completedOrder.total)}</strong>
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={`/track?q=${encodeURIComponent(completedOrder.orderNumber)}`}>
              <Button size="lg" withButterfly>
                <span>ติดตามสถานะพัสดุ &amp; ออเดอร์</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/shop">
              <Button size="lg" variant="outline">
                กลับไปเลือกชมสินค้าต่อ
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart Screen
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-card rounded-4xl p-10">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-mint-100 text-emerald-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink">ตะกร้าสินค้ายังว่างอยู่</h1>
          <p className="mt-2 text-sm text-ink/70">
            เลือกสินค้าที่ถูกใจจากโซนพรีออเดอร์ แจก หรือพร้อมส่ง แล้วกลับมาชำระเงินที่นี่ได้เลย
          </p>
          <Link href="/shop" className="mt-6 inline-block">
            <Button size="lg" withButterfly>
              ไปหน้าร้านค้า
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & 3-Step Progress Bar */}
      <div className="mb-8">
        <h1 className="text-display-section font-serif font-bold text-ink">
          ดำเนินการสั่งซื้อ
        </h1>

        <ol
          className={`mt-6 grid gap-2 sm:gap-4 ${
            hasPhysicalItems ? 'grid-cols-3' : 'grid-cols-2'
          }`}
          aria-label="ขั้นตอนการสั่งซื้อ"
        >
          {activeSteps.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            const done = step > s.id;
            return (
              <li
                key={s.id}
                className={`flex items-center gap-2.5 rounded-2xl border p-3 transition sm:px-4 sm:py-3.5 ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-emerald-soft'
                    : done
                      ? 'border-emerald-500/40 bg-mint-100 text-emerald-800'
                      : 'border-mint-200 bg-white/75 text-ink/60'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-mint-100 text-emerald-800'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider opacity-80">
                    ขั้นที่ {s.stepNum}
                  </p>
                  <p className="truncate text-xs font-semibold sm:text-sm">{s.title}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Step Content */}
        <div className="lg:col-span-8">
          {/* STEP 1: CART */}
          {step === 1 && (
            <div className="glass-card rounded-3xl p-5 sm:p-7">
              <h2 className="mb-5 font-serif text-xl font-bold text-ink">
                ตรวจสอบรายการในตะกร้า ({items.length} รายการ)
              </h2>
              <ul className="divide-y divide-mint-200/70">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variant || ''}`}
                    className="flex flex-col gap-4 py-4 first:pt-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-1 items-center gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-mint-100">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-medium text-emerald-800">
                          {ZONE_META[item.zone].label}
                        </span>
                        <h3 className="font-serif text-base font-semibold text-ink">
                          {item.title}
                        </h3>
                        {item.variant && (
                          <p className="text-xs text-ink/65">ตัวเลือก: {item.variant}</p>
                        )}
                        <p className="mt-1 font-serif text-sm font-bold text-emerald-700">
                          {formatPrice(item.price, item.zone)} / ชิ้น
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="flex items-center gap-1.5 rounded-2xl border border-mint-200 bg-white p-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variant, item.quantity - 1)
                          }
                          aria-label="ลดจำนวน"
                          className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-mint-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[26px] text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variant, item.quantity + 1)
                          }
                          disabled={item.isDigital || item.quantity >= item.maxStock}
                          aria-label="เพิ่มจำนวน"
                          className="flex h-8 w-8 items-center justify-center rounded-xl hover:bg-mint-100 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="min-w-[76px] text-right font-serif text-base font-bold text-ink">
                        {formatPrice(item.price * item.quantity, item.zone)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.variant)}
                        aria-label="ลบสินค้า"
                        className="rounded-xl p-2 text-ink/45 hover:bg-blush/60 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {!hasPhysicalItems && (
                <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-mint-100/60 px-4 py-3 text-xs text-emerald-800">
                  รายการในตะกร้าเป็นสินค้าดิจิทัลทั้งหมด —{' '}
                  <strong>ไม่ต้องกรอกที่อยู่จัดส่งพัสดุ</strong> สามารถข้ามไปขั้นตอนชำระเงินได้ทันที
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <Button
                  size="lg"
                  withButterfly
                  onClick={() => setStep(hasPhysicalItems ? 2 : 3)}
                >
                  <span>
                    {hasPhysicalItems ? 'ถัดไป: กรอกข้อมูลจัดส่ง' : 'ถัดไป: ชำระเงิน'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: SHIPPING */}
          {step === 2 && (
            <div className="glass-card rounded-3xl p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-bold text-ink">ข้อมูลจัดส่งพัสดุ</h2>
                {user && user.saved_addresses.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {user.saved_addresses.map((saved, idx) => (
                      <button
                        key={saved.id || idx}
                        type="button"
                        onClick={() => setAddress(saved)}
                        className="rounded-full border border-emerald-500/35 bg-mint-100 px-3 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-600 hover:text-white"
                      >
                        ใช้ที่อยู่: {saved.label || saved.province}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    ชื่อ-นามสกุลผู้รับ *
                  </label>
                  <input
                    type="text"
                    value={address.full_name}
                    onChange={(e) => setAddress({ ...address, full_name: e.target.value })}
                    placeholder="เช่น น.ส. ณัฐธิดา ลมหายใจมิ้น"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.full_name && (
                    <p className="mt-1 text-xs text-rose-700">{errors.full_name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    เบอร์โทรศัพท์ (10 หลัก) *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={12}
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    placeholder="0891234567"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-rose-700">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    อีเมลสำหรับรับแจ้งสถานะ (ไม่บังคับ)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    บ้านเลขที่ / หมู่ / อาคาร / ซอย / ถนน *
                  </label>
                  <input
                    type="text"
                    value={address.address_line}
                    onChange={(e) => setAddress({ ...address, address_line: e.target.value })}
                    placeholder="88/12 หมู่บ้านพฤกษา ซอยอารีย์ 4"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.address_line && (
                    <p className="mt-1 text-xs text-rose-700">{errors.address_line}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    ตำบล / แขวง *
                  </label>
                  <input
                    type="text"
                    value={address.subdistrict}
                    onChange={(e) => setAddress({ ...address, subdistrict: e.target.value })}
                    placeholder="สามเสนใน"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.subdistrict && (
                    <p className="mt-1 text-xs text-rose-700">{errors.subdistrict}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    อำเภอ / เขต *
                  </label>
                  <input
                    type="text"
                    value={address.district}
                    onChange={(e) => setAddress({ ...address, district: e.target.value })}
                    placeholder="พญาไท"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.district && (
                    <p className="mt-1 text-xs text-rose-700">{errors.district}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    จังหวัด *
                  </label>
                  <input
                    type="text"
                    value={address.province}
                    onChange={(e) => setAddress({ ...address, province: e.target.value })}
                    placeholder="กรุงเทพมหานคร"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.province && (
                    <p className="mt-1 text-xs text-rose-700">{errors.province}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    รหัสไปรษณีย์ (5 หลัก) *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={address.postal_code}
                    onChange={(e) =>
                      setAddress({
                        ...address,
                        postal_code: e.target.value.replace(/\D/g, '').slice(0, 5),
                      })
                    }
                    placeholder="10400"
                    className="h-11 w-full rounded-2xl border border-mint-200 bg-white px-4 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  {errors.postal_code && (
                    <p className="mt-1 text-xs text-rose-700">{errors.postal_code}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-emerald-800">
                    หมายเหตุถึงร้าน (ถ้ามี)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="เช่น ฝากเขียนโน้ตสั้นๆ หรือแจ้งเวลาสะดวกรับพัสดุ"
                    className="w-full rounded-2xl border border-mint-200 bg-white p-3.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {user && (
                <label className="mt-4 flex items-center gap-2 text-xs text-ink/80">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="h-4 w-4 rounded border-mint-300 accent-emerald-600"
                  />
                  <span>บันทึกที่อยู่นี้ไว้ในบัญชีสำหรับสั่งซื้อครั้งถัดไป</span>
                </label>
              )}

              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  กลับไปตะกร้า
                </Button>
                <Button
                  size="lg"
                  withButterfly
                  onClick={() => {
                    if (validateStep2()) setStep(3);
                  }}
                >
                  <span>ถัดไป: ชำระเงิน</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT & SLIP UPLOAD */}
          {step === 3 && (
            <div className="glass-card rounded-3xl p-5 sm:p-7">
              <h2 className="mb-5 font-serif text-xl font-bold text-ink">
                ชำระเงินและแนบหลักฐานการโอน
              </h2>

              {requiresSlip ? (
                <>
                  {/* Bank Transfer Card (loaded dynamically from settings table) */}
                  <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-6 text-mint-50 shadow-emerald-soft">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-gold-glow">
                          <Sparkles className="h-3.5 w-3.5" />
                          บัญชีรับโอนอย่างเป็นทางการ
                        </span>
                        <h3 className="mt-3 font-serif text-lg font-bold text-white">
                          {paymentSettings.bank_name}
                        </h3>
                        <p className="mt-1 text-sm text-mint-200">
                          ชื่อบัญชี: {paymentSettings.account_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-mint-200/80">ยอดที่ต้องโอน</p>
                        <p className="font-serif text-3xl font-bold text-gold-glow">
                          {formatPrice(totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint-300/20 bg-forest-950/60 px-4 py-3.5">
                      <div>
                        <p className="text-[11px] text-mint-200/75">เลขที่บัญชี</p>
                        <p className="font-mono text-xl font-bold tracking-wider text-white sm:text-2xl">
                          {paymentSettings.account_number}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={copyAccountNumber}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>คัดลอกเลขบัญชี</span>
                      </Button>
                    </div>

                    {paymentSettings.qr_image_url && (
                      <div className="mt-4 flex justify-center">
                        <div className="overflow-hidden rounded-2xl bg-white p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={paymentSettings.qr_image_url}
                            alt="QR Code ชำระเงิน"
                            className="h-44 w-44 object-contain"
                          />
                        </div>
                      </div>
                    )}

                    <p className="mt-4 text-xs leading-relaxed text-mint-200/80">
                      {paymentSettings.payment_note}
                    </p>
                  </div>

                  {/* Slip Upload Box */}
                  <div className="mt-6">
                    <label className="mb-2 block text-sm font-semibold text-ink">
                      อัปโหลดสลิปการโอนเงิน * (JPG / PNG / WebP ไม่เกิน 5MB)
                    </label>

                    {slipPreview ? (
                      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/40 bg-white p-4">
                        <div className="flex flex-col items-center gap-4 sm:flex-row">
                          <div className="relative h-56 w-44 shrink-0 overflow-hidden rounded-2xl border border-mint-200 bg-mint-50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={slipPreview}
                              alt="ตัวอย่างสลิปโอนเงิน"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="flex-1 text-center sm:text-left">
                            <p className="font-serif text-base font-semibold text-emerald-800">
                              แนบสลิปเรียบร้อยแล้ว
                            </p>
                            <p className="mt-1 text-xs text-ink/70">{slipFile?.name}</p>
                            <Button
                              size="sm"
                              variant="outline"
                              className="mt-4"
                              onClick={() => {
                                setSlipFile(null);
                                setSlipPreview(null);
                              }}
                            >
                              <X className="h-3.5 w-3.5" />
                              เปลี่ยนรูปสลิป
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-mint-300 bg-white/75 px-6 py-10 text-center transition hover:border-emerald-500 hover:bg-mint-100/40">
                        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-100 text-emerald-700">
                          <ImagePlus className="h-6 w-6" />
                        </span>
                        <span className="font-serif text-base font-semibold text-ink">
                          แตะเพื่อเลือกรูปสลิปโอนเงิน
                        </span>
                        <span className="mt-1 text-xs text-ink/65">
                          รองรับไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleSelectSlip}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-3xl border border-mint-200 bg-mint-100/60 p-6 text-center">
                  <Sparkles className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
                  <h3 className="font-serif text-lg font-bold text-ink">
                    คำสั่งซื้อนี้ไม่มีค่าใช้จ่าย (ฟรี)
                  </h3>
                  <p className="mt-1 text-sm text-ink/75">
                    สามารถกดยืนยันคำสั่งซื้อได้ทันทีโดยไม่ต้องแนบสลิปโอนเงิน
                  </p>
                </div>
              )}

              <div className="mt-7 flex flex-wrap justify-between gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(hasPhysicalItems ? 2 : 1)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {hasPhysicalItems ? 'แก้ไขที่อยู่จัดส่ง' : 'กลับไปตะกร้า'}
                </Button>
                <Button
                  size="lg"
                  withButterfly
                  loading={submitting}
                  onClick={handleSubmitOrder}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>ยืนยันคำสั่งซื้อ</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Order Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="glass-card sticky top-24 rounded-3xl p-6">
            <h3 className="font-serif text-lg font-bold text-ink">สรุปรายการสั่งซื้อ</h3>
            <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1 text-sm">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant || ''}`}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{item.title}</p>
                    <p className="text-xs text-ink/60">
                      × {item.quantity} {item.variant ? `• ${item.variant}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 font-medium text-emerald-800">
                    {formatPrice(item.price * item.quantity, item.zone)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-mint-200 pt-4 text-sm">
              <div className="flex justify-between text-ink/80">
                <span>ยอดรวมสินค้า</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink/80">
                <span>ค่าจัดส่ง</span>
                <span>{shippingFee === 0 ? 'ฟรี' : formatPrice(shippingFee)}</span>
              </div>
              {hasPhysicalItems && shippingFee > 0 && (
                <p className="text-[11px] text-emerald-800/75">
                  ช้อปครบ {formatPrice(paymentSettings.free_shipping_threshold)} ส่งฟรีทันที!
                </p>
              )}
              <div className="flex justify-between border-t border-mint-200 pt-3 font-serif text-lg font-bold text-ink">
                <span>ยอดสุทธิ</span>
                <span className="text-emerald-700">{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
