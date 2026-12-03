'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ExternalLink, Palette, Store } from 'lucide-react';
import type { Artist } from '@/types/database';
import { HankoStamp } from '@/components/svg/HankoStamp';

export function ArtistsSection({ artists }: { artists: Artist[] }) {
  const illustratorList = artists.filter((a) => a.owner_type === 'artist');
  const shopOwnerList = artists.filter((a) => a.owner_type === 'shop_owner');

  return (
    <section id="artists" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="font-jp text-xs tracking-[0.28em] text-emerald-800/80">
          作家と店主 • ผู้สร้างสรรค์และผู้ดูแลร้าน
        </p>
        <h2 className="text-display-section mt-1 font-serif font-bold text-ink">
          ติดตามนักวาดและช่องทางเจ้าของร้าน
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-ink/75">
          ติดตามภาพวาดใหม่ สปอยล์งานรอบพรีออเดอร์ และกิจกรรมแจกของที่ระลึกได้โดยตรงจากทุกแพลตฟอร์ม
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Artists Column */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            <Palette className="h-4 w-4 text-emerald-600" />
            <span>ช่องทางติดตามนักวาด</span>
          </div>

          {illustratorList.length === 0 ? (
            <div className="glass-card rounded-3xl border border-dashed border-emerald-500/35 p-8 text-center text-sm text-ink/70">
              ยังไม่มีข้อมูลนักวาด (เพิ่มได้จากหลังบ้านเมนู &quot;นักวาด &amp; เจ้าของร้าน&quot;)
            </div>
          ) : (
            illustratorList.map((artist) => (
            <motion.div
              key={artist.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="shoji-frame glass-card relative overflow-hidden rounded-3xl p-6 sm:p-7"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-2 border-emerald-500/35 bg-forest-900 shadow-emerald-soft">
                  <Image
                    src={artist.avatar_url || '/artworks/artist-rinne.svg'}
                    alt={artist.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-ink">{artist.name}</h3>
                    <HankoStamp char="絵" tone="blush" size="sm" />
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-emerald-800">{artist.role_title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{artist.bio}</p>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {(artist.social_links || []).map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-2xl border border-mint-200 bg-white/90 px-3.5 py-2 text-xs font-medium text-ink shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-600 hover:text-white"
                      >
                        <span>{link.label}</span>
                        {link.handle && <span className="opacity-70">{link.handle}</span>}
                        <ExternalLink className="h-3 w-3 opacity-75" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
            ))
          )}
        </div>

        {/* Shop Owner Column (Separated clearly as requested) */}
        <div className="space-y-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            <Store className="h-4 w-4 text-emerald-600" />
            <span>ช่องทางเจ้าของร้าน & ดูแลออเดอร์</span>
          </div>

          {shopOwnerList.length === 0 ? (
            <div className="glass-card rounded-3xl border border-dashed border-emerald-500/35 p-8 text-center text-sm text-ink/70">
              ยังไม่มีข้อมูลช่องทางเจ้าของร้าน (เพิ่มได้จากหลังบ้านเมนู &quot;นักวาด &amp; เจ้าของร้าน&quot;)
            </div>
          ) : (
            shopOwnerList.map((owner) => (
            <motion.div
              key={owner.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.08 }}
              className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-6 text-mint-50 shadow-emerald-soft sm:p-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 right-4 font-jp text-8xl text-mint-100/[0.06]"
              >
                店
              </span>

              <div className="flex items-center gap-4">
                <div className="relative h-18 w-18 h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl border border-mint-300/30 bg-mint-100">
                  <Image
                    src={owner.avatar_url || '/artworks/owner-studio.svg'}
                    alt={owner.name}
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-mint-50">{owner.name}</h3>
                  <p className="text-xs text-gold-glow/90">{owner.role_title}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-mint-100/85">{owner.bio}</p>

              <div className="mt-5 space-y-2">
                {(owner.social_links || []).map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-mint-300/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-mint-50 backdrop-blur-md transition hover:border-gold-glow/70 hover:bg-white/15"
                  >
                    <div>
                      <span className="font-semibold">{link.label}</span>
                      {link.handle && (
                        <span className="ml-2 text-mint-200/80">{link.handle}</span>
                      )}
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-gold-glow" />
                  </a>
                ))}
              </div>
            </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
