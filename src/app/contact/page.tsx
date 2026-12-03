import type { Metadata } from 'next';
import Link from 'next/link';
import { HelpCircle, Sparkles } from 'lucide-react';
import { getAllSettings } from '@/lib/store-service';
import { ContactSection } from '@/components/sections/ContactSection';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ติดต่อร้าน Suichou',
  description:
    'ช่องทางติดต่อสอบถาม แจ้งปัญหาออเดอร์ และคำถามที่พบบ่อยของร้าน Suichou',
};

const FAQS = [
  {
    q: 'สั่งสินค้าพรีออเดอร์แล้ว ต้องรอกี่วันจึงจะได้รับพัสดุ?',
    a: 'หลังปิดรับพรีออเดอร์ จะใช้เวลาผลิตและตรวจสอบคุณภาพประมาณ 20–25 วัน โดยสามารถติดตามอัปเดตสถานะและเลขพัสดุได้ตลอดในหน้าบัญชีลูกค้า',
  },
  {
    q: 'โอนเงินและแนบสลิปแล้ว ใช้เวลาตรวจนานไหม?',
    a: 'ทีมงานจะตรวจสอบหลักฐานการโอนเงินภายใน 24 ชั่วโมง เมื่อยืนยันเรียบร้อย สถานะออเดอร์จะเปลี่ยนเป็น "กำลังเตรียมสินค้า" โดยอัตโนมัติ',
  },
  {
    q: 'สินค้าแจกฟรี (Wallpaper) ดาวน์โหลดอย่างไร?',
    a: 'เพียงเข้าสู่ระบบสมาชิก แล้วเปิดหน้าสินค้า Wallpaper หมวดแจกฟรี หรือไปที่แท็บ "ไฟล์ดาวน์โหลด" ในหน้าบัญชีของคุณ ก็สามารถกดดาวน์โหลดไฟล์ความละเอียดสูงได้ทันที',
  },
  {
    q: 'หากต้องการแก้ไขที่อยู่จัดส่งหลังสั่งซื้อแล้ว ต้องทำอย่างไร?',
    a: 'สามารถทักแจ้งหมายเลขออเดอร์พร้อมที่อยู่ใหม่ได้ที่ LINE Official หรืออีเมลด้านบน ก่อนที่สถานะออเดอร์จะเปลี่ยนเป็น "จัดส่งแล้ว"',
  },
];

export default async function ContactPage() {
  const settings = await getAllSettings();
  const shopName = settings.site_content.shop_name || 'Suichou';
  const faqs =
    settings.contact.faqs && settings.contact.faqs.length > 0 ? settings.contact.faqs : FAQS;

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <HankoStamp char="縁" tone="emerald" size="sm" />
          <span className="font-jp text-xs tracking-[0.25em] text-emerald-800/80">
            お問い合わせ • CONTACT STUDIO
          </span>
        </div>
        <h1 className="text-display-section font-serif font-bold text-ink">
          ติดต่อและสอบถามสตูดิโอ <span className="font-brand font-normal">{shopName}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink/75">
          {settings.contact.contact_description ||
            'หากมีคำถามเรื่องสินค้า รอบพรีออเดอร์ หรืออยากติดตามพัสดุ ทีมงานยินดีดูแลอย่างอบอุ่นเสมอ'}
        </p>
      </div>

      {/* Main Contact Channels Card */}
      <ContactSection contact={settings.contact} />

      {/* Helpful Shortcuts & FAQ */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href="/artists"
            className="glass-card group flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:border-emerald-500"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-emerald-800 transition group-hover:bg-emerald-600 group-hover:text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-ink">ช่องทางโซเชียลของนักวาดและร้าน</h2>
              <p className="text-xs text-ink/70">ติดตามประกาศรอบพรีออเดอร์ใหม่ทาง X, IG และ Facebook</p>
            </div>
          </Link>
        </div>

        {faqs.length > 0 && (
          <div className="shoji-frame glass-card rounded-4xl p-6 sm:p-9">
            <div className="mb-6 flex items-center gap-2.5">
              <HelpCircle className="h-5 w-5 text-emerald-600" />
              <h2 className="font-serif text-xl font-bold text-ink sm:text-2xl">
                คำถามที่พบบ่อย (FAQ)
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {faqs.map((item, idx) => (
                <div
                  key={`${item.q}-${idx}`}
                  className="rounded-2xl border border-mint-200/80 bg-white/80 p-5"
                >
                  <h3 className="font-serif text-base font-semibold text-ink">{item.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
