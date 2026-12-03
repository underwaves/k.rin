'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Eye, ShoppingBag, Sparkles, Clock, Download } from 'lucide-react';
import type { Product } from '@/types/database';
import { BLUR_DATA_URL, ZONE_META, formatPrice, formatThaiDate } from '@/lib/format';
import { CornerWebSvg } from '@/components/svg/CornerWebSvg';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/components/ui/ToastProvider';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [quickOpen, setQuickOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.[0]
  );

  const cover = product.images?.[0]?.url || '/artworks/prod-preorder-standee.svg';
  const zoneMeta = ZONE_META[product.zone];
  const isOutOfStock = !product.is_digital && product.stock <= 0;

  const handleAddToCart = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: cover,
      zone: product.zone,
      price: product.zone === 'giveaway' ? 0 : product.price,
      quantity: 1,
      variant: selectedVariant || product.variants?.[0],
      isDigital: product.is_digital,
      maxStock: product.is_digital ? 1 : product.stock,
    });
    showToast(`เพิ่ม "${product.title}" ลงตะกร้าแล้ว`);
    setQuickOpen(false);
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
        className="glass-card group relative flex flex-col overflow-hidden rounded-3xl p-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/50 hover:shadow-emerald-hover"
      >
        {/* Decorative Corner Spiderweb SVG */}
        <CornerWebSvg className="pointer-events-none absolute left-0 top-0 z-10 h-14 w-14 text-emerald-600/70 transition-opacity duration-300 group-hover:opacity-90" />

        {/* Image Wrapper */}
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-mint-100/70"
        >
          <Image
            src={cover}
            alt={product.images?.[0]?.alt_text || product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />

          {/* Zone Badge */}
          <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
            <Badge className={`${zoneMeta.badgeClass} backdrop-blur-md`}>
              <span className="font-jp text-[11px]">{zoneMeta.jp}</span>
              <span>{zoneMeta.label}</span>
            </Badge>
            {product.is_digital && (
              <Badge className="border-mint-200/80 bg-forest-900/80 text-gold-glow backdrop-blur-md">
                ดิจิทัล
              </Badge>
            )}
          </div>

          {/* Quick View Button on Hover */}
          <div className="absolute inset-x-3 bottom-3 z-10 flex justify-center opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:translate-y-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-mint-200 bg-white/92 px-3.5 py-1.5 text-xs font-medium text-ink shadow-emerald-soft backdrop-blur-md transition hover:bg-emerald-600 hover:text-white"
            >
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>ดูด่วน</span>
            </button>
          </div>

          {isOutOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-forest-950/55 backdrop-blur-[2px]">
              <span className="rounded-full border border-mint-200/40 bg-forest-900/90 px-4 py-1.5 font-serif text-sm text-mint-100">
                สินค้าหมดแล้ว
              </span>
            </div>
          )}
        </Link>

        {/* Body */}
        <div className="flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-3.5">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-emerald-800/80">
              <span>{product.product_type?.name_th || 'ผลงานสะสม'}</span>
              {product.zone === 'preorder' && product.preorder_end ? (
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <Clock className="h-3 w-3" />
                  ปิดพรี {formatThaiDate(product.preorder_end)}
                </span>
              ) : !product.is_digital ? (
                <span className={product.stock <= 5 ? 'font-medium text-rose-700' : ''}>
                  {isOutOfStock ? 'หมดชั่วคราว' : `เหลือ ${product.stock} ชิ้น`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <Sparkles className="h-3 w-3" />
                  พร้อมโหลด
                </span>
              )}
            </div>

            <Link href={`/products/${product.slug}`} className="block">
              <h3 className="line-clamp-2 font-serif text-[15px] font-semibold leading-snug text-ink transition group-hover:text-emerald-600">
                {product.title}
              </h3>
            </Link>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-mint-200/60 pt-3">
            <div>
              <p className="font-serif text-lg font-bold text-emerald-800">
                {formatPrice(product.price, product.zone)}
              </p>
            </div>

            {product.zone === 'giveaway' && product.is_digital ? (
              <Link
                href={`/products/${product.slug}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-mint-100 px-3 text-xs font-medium text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>รับไฟล์ฟรี</span>
              </Link>
            ) : (
              <Button
                size="sm"
                variant="primary"
                withButterfly
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                aria-label={`หยิบ ${product.title} ใส่ตะกร้า`}
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{isOutOfStock ? 'หมด' : 'ใส่ตะกร้า'}</span>
              </Button>
            )}
          </div>
        </div>
      </motion.article>

      {/* Quick View Modal */}
      <Modal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        title="ตัวอย่างสินค้าด่วน"
        maxWidthClass="max-w-2xl"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-mint-200 bg-mint-100">
            <Image
              src={cover}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, 320px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-between gap-4">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge className={zoneMeta.badgeClass}>{zoneMeta.label}</Badge>
                {product.product_type && (
                  <Badge className="border-mint-200 bg-white text-emerald-800">
                    {product.product_type.name_th}
                  </Badge>
                )}
              </div>
              <h4 className="font-serif text-xl font-bold text-ink">{product.title}</h4>
              <p className="mt-1 font-serif text-2xl font-bold text-emerald-600">
                {formatPrice(product.price, product.zone)}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink/80">{product.description}</p>

              {product.variants && product.variants.length > 0 && (
                <div className="mt-4">
                  <p className="mb-1.5 text-xs font-medium text-emerald-800">เลือกแบบ / ตัวเลือก</p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`rounded-xl border px-3 py-1.5 text-xs transition ${
                          selectedVariant === v
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-mint-200 bg-white text-ink hover:border-emerald-500'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Button
                className="flex-1"
                withButterfly
                disabled={isOutOfStock}
                onClick={handleAddToCart}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{isOutOfStock ? 'สินค้าหมด' : 'หยิบใส่ตะกร้า'}</span>
              </Button>
              <Link
                href={`/products/${product.slug}`}
                onClick={() => setQuickOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-2xl border border-mint-300 bg-white px-4 text-sm font-medium text-ink transition hover:bg-mint-100"
              >
                รายละเอียดเต็ม
              </Link>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
