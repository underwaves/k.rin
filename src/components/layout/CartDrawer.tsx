'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatPrice, ZONE_META } from '@/lib/format';
import { Button } from '@/components/ui/Button';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    subtotal,
    totalCount,
  } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[78]" role="dialog" aria-modal="true" aria-label="ตะกร้าสินค้า">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-forest-950/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-mint-200 bg-mint-50 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-mint-200 bg-white/85 px-6 py-4 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-mint-100 text-emerald-800">
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="font-serif text-base font-bold text-ink">ตะกร้าความฝัน</h2>
                  <p className="text-xs text-emerald-800/75">{totalCount} รายการในตะกร้า</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="ปิดตะกร้าสินค้า"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-mint-200 bg-white text-ink hover:bg-mint-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-mint-100 text-emerald-600">
                    <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
                  </div>
                  <p className="font-serif text-base font-semibold text-ink">
                    ยังไม่มีสินค้าในตะกร้า
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink/70">
                    ลองแวะชมโซนพรีออเดอร์ ของแจก หรือสินค้าพร้อมส่งจากร้าน Suichou ดูสิ
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-emerald-soft hover:bg-emerald-500"
                  >
                    เลือกชมสินค้า
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3.5">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variant || ''}`}
                      className="flex gap-3.5 rounded-2xl border border-mint-200/80 bg-white/85 p-3 shadow-sm"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-mint-100">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setDrawerOpen(false)}
                              className="line-clamp-2 text-sm font-semibold leading-snug text-ink hover:text-emerald-600"
                            >
                              {item.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.productId, item.variant)}
                              aria-label="ลบออกจากตะกร้า"
                              className="rounded-lg p-1 text-ink/45 transition hover:bg-blush/50 hover:text-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-emerald-800/75">
                            <span>{ZONE_META[item.zone].label}</span>
                            {item.variant && <span>• {item.variant}</span>}
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-serif text-sm font-bold text-emerald-800">
                            {formatPrice(item.price * item.quantity, item.zone)}
                          </span>
                          <div className="flex items-center gap-1 rounded-xl border border-mint-200 bg-mint-50 p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.variant, item.quantity - 1)
                              }
                              aria-label="ลดจำนวน"
                              className="flex h-6 w-6 items-center justify-center rounded-lg text-ink hover:bg-white"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[22px] text-center text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.variant, item.quantity + 1)
                              }
                              aria-label="เพิ่มจำนวน"
                              disabled={item.isDigital || item.quantity >= item.maxStock}
                              className="flex h-6 w-6 items-center justify-center rounded-lg text-ink hover:bg-white disabled:opacity-40"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-mint-200 bg-white/90 p-5 backdrop-blur-md">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-ink/75">ยอดรวมสินค้า</span>
                  <span className="font-serif text-xl font-bold text-emerald-800">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mb-4 text-[11px] text-emerald-800/75">
                  ค่าจัดส่งจะคำนวณให้อัตโนมัติในขั้นตอนชำระเงิน (สินค้าดิจิทัลฟรีค่าส่ง)
                </p>
                <Link href="/checkout" onClick={() => setDrawerOpen(false)} className="block">
                  <Button className="w-full" size="lg" withButterfly>
                    <span>ดำเนินการสั่งซื้อ</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
