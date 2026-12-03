'use client';

import React from 'react';
import { Mail, MessageCircle, Clock, Copy, Sparkles, ExternalLink, Headphones } from 'lucide-react';
import type { ContactSettings } from '@/types/database';
import { useToast } from '@/components/ui/ToastProvider';
import { Button } from '@/components/ui/Button';

export function ContactSection({ contact }: { contact: ContactSettings }) {
  const { showToast } = useToast();

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`คัดลอก${label} (${text}) เรียบร้อยแล้ว`);
    } catch {
      showToast('ไม่สามารถคัดลอกได้ กรุณาคัดลอกด้วยตนเอง', 'error');
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-4xl border border-emerald-500/30 bg-gradient-to-br from-forest-900 via-forest-900 to-emerald-800 p-7 text-mint-50 shadow-emerald-hover sm:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-mint-300/25 bg-forest-950/50 px-3.5 py-1 text-xs text-gold-glow">
              <Sparkles className="h-3.5 w-3.5" />
              <span>สอบถามเพิ่มเติม / แจ้งปัญหาออเดอร์</span>
            </div>
            <h2 className="text-display-section mt-3 font-serif font-bold text-mint-50">
              {contact.contact_heading || 'พูดคุยกับทีมงานร้าน Suichou'}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mint-200/85">
              {contact.contact_description ||
                'มีคำถามเรื่องรอบพรีออเดอร์ ขนาดสินค้า การแพ็กส่ง หรือต้องการอัปเดตที่อยู่จัดส่ง สามารถทักหาเราได้ทุกช่องทางด้านล่าง ยินดีดูแลอย่างอบอุ่นเสมอ'}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-gold-glow/90">
              <Clock className="h-4 w-4" />
              <span>{contact.hours}</span>
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-mint-300/20 bg-white/10 p-4 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/25 text-gold-glow">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs text-mint-200/75">LINE Official</p>
                  <p className="font-medium text-white">{contact.line_id}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyText(contact.line_id, ' LINE ID')}
                className="border-mint-300/30 bg-white/10 text-mint-50 hover:bg-white/20"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>คัดลอก</span>
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-mint-300/20 bg-white/10 p-4 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/25 text-gold-glow">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-mint-200/75">อีเมลติดต่อ</p>
                  <p className="truncate font-medium text-white">{contact.email}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyText(contact.email, 'อีเมล')}
                className="border-mint-300/30 bg-white/10 text-mint-50 hover:bg-white/20"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>คัดลอก</span>
              </Button>
            </div>

            {contact.discord !== '' && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-mint-300/20 bg-white/10 p-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/25 text-gold-glow">
                    <Headphones className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-mint-200/75">Discord</p>
                    <p className="truncate font-medium text-white">
                      {contact.discord || 'Suichou Community'}
                    </p>
                  </div>
                </div>
                {contact.discord_url ? (
                  <a
                    href={contact.discord_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-mint-300/30 bg-white/10 px-3 text-xs font-medium text-mint-50 transition hover:bg-white/20"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>เข้าร่วม</span>
                  </a>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      copyText(contact.discord || 'Suichou Community', ' Discord')
                    }
                    className="border-mint-300/30 bg-white/10 text-mint-50 hover:bg-white/20"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>คัดลอก</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
