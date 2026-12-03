import React from 'react';
import Link from 'next/link';
import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { Mail, MessageCircle, Sparkles } from 'lucide-react';
import type { ContactSettings, SiteContentSettings } from '@/types/database';

interface FooterProps {
  contact: ContactSettings;
  site: SiteContentSettings;
}

export function Footer({ contact, site }: FooterProps) {
  const shopName = site.shop_name || 'Suichou';
  const shopNameJp = site.shop_name_jp || '夢の精霊';
  const brandSubtitle = site.brand_subtitle || 'DREAMCATCHER ATELIER';
  const footerDesc =
    site.footer_description ||
    `ร้านค้าอย่างเป็นทางการของ ${shopName} รวบรวมงานพรีออเดอร์ลิมิเต็ด ของแจกแทนคำขอบคุณ และผลงานพร้อมส่งที่ถักทอด้วยความตั้งใจ`;
  const footerCopyright =
    site.footer_copyright || `${shopName} (${brandSubtitle}). สงวนลิขสิทธิ์ผลงานศิลปะทุกชิ้น`;

  return (
    <footer className="relative z-10 overflow-hidden bg-forest-950 text-mint-100">
      {/* Subtle Top Seigaiha Glow Line */}
      <div className="h-1 w-full bg-gradient-to-r from-forest-900 via-emerald-500 to-forest-900 opacity-70" />

      {/* Watermark 夢 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-6 select-none font-jp text-[180px] leading-none text-mint-100/[0.04]"
      >
        夢
      </span>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-mint-300/20 bg-forest-900">
                <DreamcatcherSvg className="h-9 w-7" tone="light" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-brand text-2xl font-normal tracking-wide text-mint-50">
                    {shopName}
                  </span>
                  <HankoStamp char="夢" tone="blush" size="sm" />
                </div>
                <p className="font-jp text-xs tracking-[0.25em] text-gold-glow/85">
                  {shopNameJp} • {brandSubtitle}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mint-200/80">{footerDesc}</p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="mb-3 font-serif text-sm font-semibold text-gold-glow">สำรวจร้าน</h3>
            <ul className="space-y-2.5 text-sm text-mint-200/80">
              <li>
                <Link href="/shop?zone=preorder" className="transition hover:text-white">
                  โซนพรีออเดอร์
                </Link>
              </li>
              <li>
                <Link href="/shop?zone=giveaway" className="transition hover:text-white">
                  โซนแจกฟรี (Wallpaper / ของที่ระลึก)
                </Link>
              </li>
              <li>
                <Link href="/shop?zone=sale" className="transition hover:text-white">
                  โซนสินค้าพร้อมส่ง
                </Link>
              </li>
              <li>
                <Link href="/track" className="transition hover:text-white">
                  ติดตามพัสดุ &amp; เช็กสถานะออเดอร์
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-4">
            <h3 className="mb-3 font-serif text-sm font-semibold text-gold-glow">ติดต่อสตูดิโอ</h3>
            <ul className="space-y-2.5 text-sm text-mint-200/80">
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
                <span>LINE: {contact.line_id}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
                <span>{contact.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold-glow" strokeWidth={1.75} />
                <span>{contact.hours}</span>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {contact.x_handle && (
                <a
                  href={contact.x_url || 'https://x.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-mint-300/20 bg-forest-900 px-3 py-1.5 text-xs text-mint-100 transition hover:border-emerald-500 hover:text-gold-glow"
                >
                  X ({contact.x_handle})
                </a>
              )}
              {contact.instagram && (
                <a
                  href={contact.instagram_url || 'https://instagram.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-mint-300/20 bg-forest-900 px-3 py-1.5 text-xs text-mint-100 transition hover:border-emerald-500 hover:text-gold-glow"
                >
                  IG ({contact.instagram})
                </a>
              )}
              {contact.facebook && (
                <a
                  href={contact.facebook_url || 'https://facebook.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-mint-300/20 bg-forest-900 px-3 py-1.5 text-xs text-mint-100 transition hover:border-emerald-500 hover:text-gold-glow"
                >
                  Facebook ({contact.facebook})
                </a>
              )}
              {(contact.discord || contact.discord_url) && (
                <a
                  href={contact.discord_url || 'https://discord.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-mint-300/20 bg-forest-900 px-3 py-1.5 text-xs text-mint-100 transition hover:border-emerald-500 hover:text-gold-glow"
                >
                  Discord ({contact.discord || 'Suichou Community'})
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-mint-300/15 pt-6 text-xs text-mint-200/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {footerCopyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-300/20 bg-forest-900/80 px-3 py-1 text-[11px] font-medium tracking-wide text-mint-100/90 shadow-sm">
              <span>Crafted with</span>
              <strong className="font-semibold text-gold-glow">WO-NAD</strong>
              <span aria-hidden="true">🍎</span>
            </span>
            <Link href="/admin" className="transition hover:text-gold-glow">
              สำหรับผู้ดูแลร้าน
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
