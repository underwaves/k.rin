'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Download,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  ZoomIn,
} from 'lucide-react';
import type { Product } from '@/types/database';
import { BLUR_DATA_URL, ZONE_META, formatPrice, formatThaiDate } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ProductCard } from '@/components/ui/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            id: 'fallback',
            product_id: product.id,
            url: '/artworks/prod-preorder-standee.svg',
            alt_text: product.title,
            sort_order: 0,
          },
        ];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [downloading, setDownloading] = useState(false);

  const zoneMeta = ZONE_META[product.zone];
  const isOutOfStock = !product.is_digital && product.stock <= 0;
  const isFreeDigital = product.zone === 'giveaway' && product.is_digital;

  const handleAdd = (goCheckout = false) => {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: images[0].url,
      zone: product.zone,
      price: product.zone === 'giveaway' ? 0 : product.price,
      quantity,
      variant: selectedVariant,
      isDigital: product.is_digital,
      maxStock: product.is_digital ? 1 : product.stock,
    });
    if (goCheckout) {
      router.push('/checkout');
    } else {
      showToast(`เพิ่ม "${product.title}" ลงตะกร้าแล้ว`);
    }
  };

  const handleDigitalDownload = async () => {
    if (!user) {
      showToast('กรุณาเข้าสู่ระบบก่อนดาวน์โหลดไฟล์ Wallpaper ฟรี', 'info');
      router.push(`/login?redirect=/products/${product.slug}`);
      return;
    }
    setDownloading(true);
    try {
      const res = await fetch(`/api/downloads/${product.id}`);
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'ไม่สามารถสร้างลิงก์ดาวน์โหลดได้', 'error');
        return;
      }
      const link = document.createElement('a');
      link.href = data.url;
      link.download = data.fileName || `${product.slug}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('เริ่มดาวน์โหลดไฟล์ความละเอียดสูงแล้ว ขอให้เพลิดเพลินกับผลงานนะ');
    } catch {
      showToast('เกิดข้อผิดพลาดระหว่างดาวน์โหลด กรุณาลองใหม่', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="เส้นทางหน้า" className="mb-6 flex items-center gap-2 text-xs text-ink/70">
        <Link
          href={`/shop?zone=${product.zone}`}
          className="inline-flex items-center gap-1 rounded-full border border-mint-200 bg-white/80 px-3 py-1.5 font-medium text-emerald-800 transition hover:bg-mint-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          กลับไปโซน{zoneMeta.label}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-ink">{product.title}</span>
      </nav>

      {/* Main Split Card */}
      <div className="shoji-frame glass-card rounded-4xl p-5 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="ขยายดูรูปสินค้า"
              className="group relative block aspect-square w-full overflow-hidden rounded-3xl border border-mint-200 bg-mint-100/70"
            >
              <Image
                src={images[activeImgIdx].url}
                alt={images[activeImgIdx].alt_text || product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-forest-950/70 px-3 py-1.5 text-xs text-mint-50 backdrop-blur-md">
                <ZoomIn className="h-3.5 w-3.5" />
                ขยายภาพ
              </span>
            </button>

            {images.length > 1 && (
              <div className="mt-3.5 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                      i === activeImgIdx
                        ? 'border-emerald-600 shadow-emerald-soft'
                        : 'border-mint-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt_text || `${product.title} ภาพที่ ${i + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={zoneMeta.badgeClass}>
                  <span className="font-jp">{zoneMeta.jp}</span>
                  <span>{zoneMeta.label}</span>
                </Badge>
                {product.product_type && (
                  <Badge className="border-mint-200 bg-white text-emerald-800">
                    {product.product_type.name_th}
                  </Badge>
                )}
                {product.is_digital && (
                  <Badge className="border-emerald-500/30 bg-forest-900 text-gold-glow">
                    ไฟล์ดิจิทัล
                  </Badge>
                )}
              </div>

              <h1 className="mt-3 font-serif text-2xl font-bold leading-snug text-ink sm:text-3xl">
                {product.title}
              </h1>
              {product.subtitle && (
                <p className="mt-1.5 text-sm font-medium text-emerald-800/85">
                  {product.subtitle}
                </p>
              )}

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif text-3xl font-bold text-emerald-600 sm:text-4xl">
                  {formatPrice(product.price, product.zone)}
                </span>
                {!product.is_digital && (
                  <span className="text-xs text-ink/65">
                    {isOutOfStock ? 'สินค้าหมดชั่วคราว' : `คงเหลือ ${product.stock} ชิ้น`}
                  </span>
                )}
              </div>

              {/* Preorder / Shipping Schedule Box */}
              {(product.preorder_end || product.estimated_ship_date) && (
                <div className="mt-5 space-y-2 rounded-2xl border border-mint-200 bg-mint-100/55 p-4 text-xs text-ink sm:text-sm">
                  {product.preorder_end && (
                    <div className="flex items-center gap-2.5">
                      <CalendarClock className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        <strong>ปิดรับพรีออเดอร์:</strong>{' '}
                        {formatThaiDate(product.preorder_end)}
                      </span>
                    </div>
                  )}
                  {product.estimated_ship_date && (
                    <div className="flex items-center gap-2.5">
                      <Truck className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        <strong>กำหนดจัดส่ง / รับไฟล์:</strong> {product.estimated_ship_date}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-ink/85 sm:text-base">
                {product.description}
              </p>

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    ตัวเลือกสินค้า
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => {
                      const selected = selectedVariant === variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() => setSelectedVariant(variant)}
                          className={`inline-flex items-center gap-1.5 rounded-2xl border px-4 py-2 text-sm transition ${
                            selected
                              ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                              : 'border-mint-200 bg-white text-ink hover:border-emerald-500'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                          <span>{variant}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Selector (for non-digital items) */}
              {!isFreeDigital && !product.is_digital && !isOutOfStock && (
                <div className="mt-6 flex items-center gap-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    จำนวน
                  </span>
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-mint-200 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="ลดจำนวน"
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-ink hover:bg-mint-100"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[32px] text-center font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      aria-label="เพิ่มจำนวน"
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-ink hover:bg-mint-100"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* CTA Buttons */}
            <div className="mt-8 border-t border-mint-200 pt-6">
              {isFreeDigital ? (
                <div className="space-y-3">
                  <Button
                    size="lg"
                    className="w-full"
                    withButterfly
                    loading={downloading}
                    onClick={handleDigitalDownload}
                  >
                    {user ? <Download className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                    <span>
                      {user
                        ? 'ดาวน์โหลด Wallpaper ฟรีทันที'
                        : 'เข้าสู่ระบบเพื่อดาวน์โหลดฟรี'}
                    </span>
                  </Button>
                  <p className="text-center text-xs text-ink/65">
                    สงวนสิทธิ์สำหรับใช้งานส่วนตัวเท่านั้น ห้ามนำไปจำหน่ายหรือดัดแปลงเชิงพาณิชย์
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    size="lg"
                    className="flex-1"
                    withButterfly
                    disabled={isOutOfStock}
                    onClick={() => handleAdd(false)}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>{isOutOfStock ? 'สินค้าหมดแล้ว' : 'หยิบใส่ตะกร้า'}</span>
                  </Button>
                  <Button
                    size="lg"
                    variant="dark"
                    className="flex-1"
                    disabled={isOutOfStock}
                    onClick={() => handleAdd(true)}
                  >
                    <Sparkles className="h-4 w-4 text-gold-glow" />
                    <span>สั่งซื้อทันที</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <div className="mb-6">
            <p className="font-jp text-xs tracking-[0.24em] text-emerald-800/80">関連作品</p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-ink">
              ผลงานที่เกี่ยวข้องที่คุณอาจหลงรัก
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Zoom Modal */}
      <Modal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.title}
        maxWidthClass="max-w-3xl"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-forest-950">
          <Image
            src={images[activeImgIdx].url}
            alt={images[activeImgIdx].alt_text || product.title}
            fill
            sizes="(max-width: 768px) 95vw, 720px"
            className="object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
