'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Package,
  PackageCheck,
  PackageSearch,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { TrackedOrderResult } from '@/app/api/track/route';
import {
  ORDER_STATUS_META,
  ORDER_TIMELINE_STEPS,
  formatPrice,
  formatThaiDateTime,
} from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { useToast } from '@/components/ui/ToastProvider';

interface CarrierInfo {
  id: string;
  name: string;
  trackUrl: (trackingNo: string) => string;
  badgeColor: string;
}

const CARRIERS: CarrierInfo[] = [
  {
    id: 'thailandpost',
    name: 'ไปรษณีย์ไทย (Thailand Post / EMS)',
    trackUrl: (no) => `https://track.thailandpost.co.th/?trackNumber=${encodeURIComponent(no)}`,
    badgeColor: 'bg-rose-600 text-white',
  },
  {
    id: 'flash',
    name: 'Flash Express',
    trackUrl: (no) =>
      `https://www.flashexpress.co.th/fle/tracking?se=${encodeURIComponent(no)}`,
    badgeColor: 'bg-amber-500 text-forest-950',
  },
  {
    id: 'kex',
    name: 'KEX Express (Kerry)',
    trackUrl: (no) => `https://th.kex-express.com/th/track/?track=${encodeURIComponent(no)}`,
    badgeColor: 'bg-orange-600 text-white',
  },
  {
    id: 'jnt',
    name: 'J&T Express',
    trackUrl: (no) => `https://www.jtexpress.co.th/service/track?waybillNo=${encodeURIComponent(no)}`,
    badgeColor: 'bg-red-600 text-white',
  },
  {
    id: 'spx',
    name: 'SPX Express',
    trackUrl: (no) => `https://spx.co.th/th/track?${encodeURIComponent(no)}`,
    badgeColor: 'bg-orange-500 text-white',
  },
  {
    id: '17track',
    name: 'ระบบตรวจสอบพัสดุรวมทุกขนส่ง (17TRACK)',
    trackUrl: (no) => `https://t.17track.net/th#nums=${encodeURIComponent(no)}`,
    badgeColor: 'bg-emerald-600 text-white',
  },
];

function detectCarrier(carrierText?: string | null, trackingNo?: string | null): CarrierInfo {
  const c = (carrierText || '').toLowerCase();
  const t = (trackingNo || '').trim().toUpperCase();

  if (c.includes('ไปรษณีย์') || c.includes('ems') || c.includes('thailand post') || /^[A-Z]{2}\d{9}TH$/.test(t)) {
    return CARRIERS[0];
  }
  if (c.includes('flash') || c.includes('แฟลช') || /^TH\d{6,}[A-Z0-9]*$/.test(t)) {
    return CARRIERS[1];
  }
  if (c.includes('kerry') || c.includes('kex') || c.includes('เคอรี่') || /^(KER|KEX|SDOF|SHP)/.test(t)) {
    return CARRIERS[2];
  }
  if (c.includes('j&t') || c.includes('jnt') || c.includes('เจแอนด์ที') || /^(6\d{11}|8\d{11})$/.test(t)) {
    return CARRIERS[3];
  }
  if (c.includes('spx') || c.includes('shopee') || /^SPX|^TH\d{12}[A-Z]$/.test(t)) {
    return CARRIERS[4];
  }
  return CARRIERS[5];
}

export function TrackClient({ shopName = 'Suichou' }: { shopName?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<TrackedOrderResult[] | null>(null);

  const performLookup = useCallback(
    async (raw: string) => {
      const clean = raw.trim();
      if (!clean) {
        setError('กรุณากรอกเลขพัสดุ หมายเลขออเดอร์ หรือเบอร์โทรศัพท์');
        return;
      }
      setLoading(true);
      setError(null);
      setSearchedQuery(clean);
      try {
        const res = await fetch(`/api/track?q=${encodeURIComponent(clean)}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'ไม่สามารถค้นหาข้อมูลพัสดุได้');
          setResults([]);
        } else {
          setResults(data.orders || []);
        }
      } catch {
        setError('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (initialQ.trim().length >= 3) {
      performLookup(initialQ);
    }
  }, [initialQ, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    router.replace(`/track?q=${encodeURIComponent(clean)}`, { scroll: false });
    performLookup(clean);
  };

  const handleCopy = async (text: string, label = 'เลขพัสดุ') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`คัดลอก${label} ${text} แล้ว`);
    } catch {
      showToast('ไม่สามารถคัดลอกได้ กรุณาคัดลอกด้วยตนเอง', 'error');
    }
  };

  const handleOpenCarrier = async (carrier: CarrierInfo, trackingNo: string) => {
    try {
      await navigator.clipboard.writeText(trackingNo);
      showToast(`คัดลอกเลขพัสดุ ${trackingNo} และเปิดหน้าติดตามของ ${carrier.name}`);
    } catch {
      // ignore clipboard block
    }
    window.open(carrier.trackUrl(trackingNo), '_blank', 'noopener,noreferrer');
  };

  const looksLikeRawTracking =
    searchedQuery.length >= 8 &&
    !/^SC-/i.test(searchedQuery) &&
    !/^0\d{8,9}$/.test(searchedQuery.replace(/[\s-]/g, ''));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Studio Banner */}
      <div className="relative mb-8 overflow-hidden rounded-4xl border border-emerald-500/25 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-7 text-mint-50 shadow-emerald-soft sm:p-10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-6 select-none font-jp text-[140px] text-mint-100/[0.06]"
        >
          便
        </span>
        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <HankoStamp char="便" tone="blush" size="sm" />
          <span className="font-jp text-xs tracking-[0.25em] text-gold-glow">
            配送状況の確認 • PARCEL &amp; ORDER TRACKING
          </span>
        </div>
        <h1 className="text-display-section relative z-10 mt-2 font-serif font-bold text-mint-50">
          ติดตามพัสดุ &amp; เช็กสถานะออเดอร์ <span className="font-brand font-normal">{shopName}</span>
        </h1>
        <p className="relative z-10 mt-2 max-w-2xl text-sm text-mint-200/85">
          ค้นหาด้วย <strong>เลขพัสดุ (Tracking Number)</strong>, <strong>หมายเลขออเดอร์ (SC-...)</strong>{' '}
          หรือ <strong>เบอร์โทรศัพท์ผู้รับ (10 หลัก)</strong> เพื่อดูสถานะการจัดส่งจริงและเช็กพัสดุกับบริษัทขนส่งได้ทันที
        </p>

        {/* Search Box inside Banner */}
        <form onSubmit={handleSubmit} className="relative z-10 mt-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-800/60" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="กรอกเลขพัสดุ (เช่น TH0199887766A), เลขออเดอร์ (SC-...) หรือเบอร์โทร 10 หลัก"
                className="h-12 w-full rounded-2xl border border-mint-200 bg-white pl-12 pr-4 text-sm text-ink placeholder:text-ink/45 focus:border-gold-glow focus:outline-none"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              loading={loading}
              withButterfly
              className="h-12 shrink-0 px-7"
            >
              <PackageSearch className="h-4 w-4" />
              <span>ตรวจสอบสถานะ</span>
            </Button>
          </div>

          {/* Quick Demo Sample Buttons */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-mint-200/85">
            <span>ตัวอย่างสำหรับทดสอบ:</span>
            <button
              type="button"
              onClick={() => {
                const sample = 'TH0199887766A';
                setQuery(sample);
                router.replace(`/track?q=${sample}`, { scroll: false });
                performLookup(sample);
              }}
              className="rounded-full border border-gold-glow/40 bg-forest-950/60 px-3 py-1 font-mono text-xs text-gold-glow transition hover:bg-emerald-700/50"
            >
              เลขพัสดุ: TH0199887766A
            </button>
            <button
              type="button"
              onClick={() => {
                const sample = 'SC-20261120-8899';
                setQuery(sample);
                router.replace(`/track?q=${sample}`, { scroll: false });
                performLookup(sample);
              }}
              className="rounded-full border border-mint-300/30 bg-forest-950/50 px-3 py-1 font-mono text-xs text-mint-100 transition hover:bg-emerald-700/50"
            >
              ออเดอร์: SC-20261120-8899
            </button>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-rose-200 bg-blush/60 px-4 py-3 text-sm text-rose-900"
        >
          {error}
        </div>
      )}

      {/* Search Results */}
      {results !== null && (
        <div className="space-y-6">
          {results.length > 0 ? (
            results.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              const carrier = detectCarrier(order.shipping_carrier, order.tracking_number);

              return (
                <article
                  key={order.id}
                  className="shoji-frame glass-card overflow-hidden rounded-4xl p-6 sm:p-8"
                >
                  {/* Top Order Summary Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-mint-200 pb-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-emerald-800/80">
                          สั่งซื้อเมื่อ {formatThaiDateTime(order.created_at)}
                        </span>
                        {order.updated_at && (
                          <span className="text-xs text-ink/55">
                            • อัปเดตล่าสุด {formatThaiDateTime(order.updated_at)}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2.5">
                        <h2 className="font-serif text-2xl font-bold text-ink">
                          ออเดอร์ #{order.order_number}
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleCopy(order.order_number, 'หมายเลขออเดอร์')}
                          className="inline-flex items-center gap-1 rounded-xl border border-mint-200 bg-white/80 px-2.5 py-1 text-xs text-emerald-800 hover:border-emerald-500"
                        >
                          <Copy className="h-3 w-3" />
                          คัดลอก
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-ink/70">
                        ผู้รับ: <strong>{order.customer_name_masked}</strong>
                        {order.customer_phone_masked !== '-' && (
                          <> • โทร: {order.customer_phone_masked}</>
                        )}
                        {!order.is_digital_only && order.province && (
                          <>
                            {' '}
                            • ปลายทาง: จ.{order.province} {order.postal_code}
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <Badge className={statusMeta.badgeClass}>{statusMeta.label}</Badge>
                      <p className="font-serif text-lg font-bold text-emerald-800">
                        ยอดสุทธิ {formatPrice(order.total_amount)}
                      </p>
                    </div>
                  </div>

                  {/* 5-Step Progress Timeline */}
                  {order.status !== 'cancelled' ? (
                    <div className="my-6">
                      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
                        {ORDER_TIMELINE_STEPS.map((st, i) => {
                          const reached = statusMeta.step >= i;
                          return (
                            <li key={st} className="flex flex-col items-center text-center">
                              <span
                                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                                  reached
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'border border-mint-200 bg-mint-50 text-ink/40'
                                }`}
                              >
                                {reached ? <Check className="h-4 w-4" /> : i + 1}
                              </span>
                              <span
                                className={`mt-1.5 text-[11px] leading-tight sm:text-xs ${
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
                    <p className="my-5 rounded-2xl bg-blush/50 px-4 py-3 text-xs text-rose-900">
                      คำสั่งซื้อนี้ถูกยกเลิกแล้ว หากมีข้อสงสัยกรุณาติดต่อทีมงานร้าน {shopName}
                    </p>
                  )}

                  {/* Parcel Tracking Number & Direct Carrier Check Card */}
                  {order.is_digital_only ? (
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-500/30 bg-mint-100/60 p-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                          <Sparkles className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-serif text-base font-bold text-ink">
                            ออเดอร์สินค้าดิจิทัล (ไม่ต้องจัดส่งพัสดุ)
                          </p>
                          <p className="text-xs text-ink/70">
                            เมื่อสถานะเป็น &quot;กำลังเตรียมสินค้า&quot; ขึ้นไป สามารถดาวน์โหลดไฟล์ได้ในหน้าบัญชีของฉัน
                          </p>
                        </div>
                      </div>
                      <Link href="/account">
                        <Button size="sm">ไปหน้าดาวน์โหลดไฟล์</Button>
                      </Link>
                    </div>
                  ) : order.tracking_number ? (
                    <div className="mb-6 rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-5 text-mint-50 shadow-emerald-soft sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/25 text-gold-glow">
                            <Truck className="h-6 w-6" />
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-mint-200/85">ขนส่ง:</span>
                              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-gold-glow">
                                {order.shipping_carrier || carrier.name}
                              </span>
                            </div>
                            <p className="mt-1 font-mono text-xl font-bold tracking-wider text-white sm:text-2xl">
                              {order.tracking_number}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopy(order.tracking_number!)}
                            className="border-mint-300/35 bg-white/10 text-mint-50 hover:bg-white/20"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>คัดลอกเลขพัสดุ</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleOpenCarrier(carrier, order.tracking_number!)}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>เช็กสถานะสดกับขนส่ง</span>
                          </Button>
                        </div>
                      </div>

                      {/* Multi-carrier quick links for this tracking number */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-mint-300/15 pt-3.5 text-xs">
                        <span className="text-mint-200/75">เปิดเช็กเลขนี้บนเว็บขนส่งโดยตรง:</span>
                        {CARRIERS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleOpenCarrier(c, order.tracking_number!)}
                            className="inline-flex items-center gap-1 rounded-full border border-mint-300/25 bg-forest-950/60 px-3 py-1 text-[11px] text-mint-100 transition hover:border-gold-glow hover:text-gold-glow"
                          >
                            <span>{c.name.split(' (')[0]}</span>
                            <ExternalLink className="h-2.5 w-2.5 opacity-75" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mb-6 flex items-center gap-3 rounded-3xl border border-mint-200 bg-mint-100/50 p-4 text-xs text-ink/75">
                      <Package className="h-5 w-5 shrink-0 text-emerald-700" />
                      <span>
                        ออเดอร์นี้อยู่ระหว่าง <strong>{statusMeta.label}</strong> —
                        เมื่อทีมงานแพ็กและจัดส่งพัสดุแล้ว เลขพัสดุ (Tracking Number) จะแสดงที่นี่ทันที
                      </span>
                    </div>
                  )}

                  {/* Order Items List */}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      รายการสินค้าในพัสดุ ({order.items.length} รายการ)
                    </p>
                    <ul className="space-y-2">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-mint-200/70 bg-white/80 p-3 text-sm"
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
                                จำนวน × {item.quantity}{' '}
                                {item.variant_label ? `• ตัวเลือก: ${item.variant_label}` : ''}
                              </p>
                            </div>
                          </div>
                          <span className="font-serif font-bold text-emerald-800">
                            {formatPrice(item.unit_price * item.quantity, item.zone)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="glass-card rounded-4xl p-8 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-100 text-emerald-700">
                <PackageSearch className="h-7 w-7" />
              </div>
              <h2 className="font-serif text-xl font-bold text-ink">
                ไม่พบออเดอร์ที่ตรงกับ &quot;{searchedQuery}&quot; ในระบบร้าน
              </h2>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-ink/70">
                กรุณาตรวจสอบตัวสะกดของเลขพัสดุ หมายเลขออเดอร์ (เช่น SC-20261120-8899) หรือเบอร์โทรศัพท์ที่ใช้สั่งซื้ออีกครั้ง
              </p>

              {/* Direct External Carrier Lookup even if not in store DB */}
              {looksLikeRawTracking && (
                <div className="mx-auto mt-6 max-w-xl rounded-3xl border border-emerald-500/30 bg-mint-100/50 p-5 text-left">
                  <p className="text-xs font-semibold text-emerald-800">
                    ต้องการนำเลขพัสดุ <span className="font-mono font-bold">{searchedQuery.toUpperCase()}</span>{' '}
                    ไปเช็กกับเว็บขนส่งโดยตรงใช่ไหม?
                  </p>
                  <p className="mt-1 text-xs text-ink/70">
                    ระบบตรวจพบรูปแบบคล้าย{' '}
                    <strong>{detectCarrier(null, searchedQuery).name}</strong> — กดปุ่มด้านล่างเพื่อคัดลอกเลขและเปิดหน้าเช็กพัสดุของขนส่งได้ทันที:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CARRIERS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleOpenCarrier(c, searchedQuery.toUpperCase())}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-mint-200 bg-white px-3 py-2 text-xs font-semibold text-ink shadow-sm transition hover:border-emerald-500 hover:text-emerald-700"
                      >
                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{c.name.split(' (')[0]}</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Carrier Direct Tracking Hub (Always visible below for direct checking) */}
      <div className="mt-10 glass-card rounded-4xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="font-serif text-lg font-bold text-ink sm:text-xl">
              เช็กเลขพัสดุกับผู้ให้บริการขนส่งโดยตรง
            </h2>
          </div>
          <span className="text-xs text-ink/60">
            คลิกเลือกขนส่งเพื่อนำเลขในช่องค้นหาไปตรวจสอบสถานะล่าสุด
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CARRIERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                const targetNo = (query || searchedQuery || 'TH0199887766A').trim();
                handleOpenCarrier(c, targetNo);
              }}
              className="group flex items-center justify-between rounded-2xl border border-mint-200 bg-white/85 p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-500"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-emerald-800 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-ink">{c.name}</p>
                  <p className="text-[11px] text-ink/60">คัดลอกเลข + เปิดหน้าเช็กพัสดุ</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-emerald-700 opacity-60 group-hover:opacity-100" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
