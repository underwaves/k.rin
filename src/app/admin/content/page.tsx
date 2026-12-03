'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Save,
  Plus,
  Trash2,
  Landmark,
  FileText,
  Phone,
  ArrowUpRight,
  Layers,
  Upload,
  Sparkles,
  HelpCircle,
  BellRing,
  Eye,
  EyeOff,
  Send,
  Copy,
} from 'lucide-react';
import type { AllSettings, Category, FaqItem, HeroHighlightItem, OrderStepItem } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';

type ContentTab = 'brand' | 'zones_steps' | 'payment' | 'contact_faq';

const DEFAULT_HIGHLIGHTS: HeroHighlightItem[] = [
  { title: '100%', subtitle: 'ลายเส้นต้นฉบับโดยนักวาด' },
  { title: '3 โซน', subtitle: 'พรีออเดอร์ • แจกฟรี • พร้อมส่ง' },
  { title: 'แพ็กพิเศษ', subtitle: 'สไตล์กระดาษญี่ปุ่น Washi' },
];

const DEFAULT_STEPS: OrderStepItem[] = [
  {
    title: 'เลือกชมและหยิบใส่ตะกร้า',
    desc: 'เลือกผลงานจากโซนพรีออเดอร์ แจกฟรี หรือพร้อมส่ง พร้อมเลือกตัวเลือกและจำนวนที่ต้องการ',
  },
  {
    title: 'กรอกข้อมูลจัดส่ง',
    desc: 'ระบุชื่อ เบอร์โทร และที่อยู่ให้ครบถ้วน หากเข้าสู่ระบบไว้สามารถเลือกที่อยู่ที่บันทึกไว้ได้ทันที',
  },
  {
    title: 'โอนเงินและแนบสลิป',
    desc: 'คัดลอกเลขบัญชีโอนเงินอย่างสะดวก แล้วอัปโหลดสลิปพร้อมพรีวิวเพื่อยืนยันคำสั่งซื้อ',
  },
  {
    title: 'ตรวจสลิปและรับความฝันถึงมือ',
    desc: 'ติดตามสถานะทุกขั้นตอนพร้อมเลขพัสดุได้ในหน้าบัญชีลูกค้า หรือดาวน์โหลดไฟล์ Wallpaper ได้ทันที',
  },
];

export default function AdminContentPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<AllSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<ContentTab>('brand');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'mascot' | 'qr' | null>(null);
  const [showLineToken, setShowLineToken] = useState(false);
  const [testingLine, setTestingLine] = useState(false);

  const handleTestLine = async () => {
    if (!settings) return;
    setTestingLine(true);
    try {
      const res = await fetch('/api/admin/line-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          line_channel_access_token: settings.payment.line_channel_access_token || '',
          line_target_id: settings.payment.line_target_id || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'ส่งแจ้งเตือนทดสอบไม่สำเร็จ', 'error');
        return;
      }
      showToast(data.message || 'ส่งข้อความแจ้งเตือนและรูปสลิปตัวอย่างเข้า LINE แล้ว!');
    } catch {
      showToast('เกิดข้อผิดพลาดในการเชื่อมต่อทดสอบส่ง LINE', 'error');
    } finally {
      setTestingLine(false);
    }
  };

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/settings');
    const data = await res.json();
    const s = data.settings as AllSettings;
    if (s) {
      if (!s.site_content.hero_highlights || s.site_content.hero_highlights.length === 0) {
        s.site_content.hero_highlights = DEFAULT_HIGHLIGHTS;
      }
      if (!s.site_content.order_steps || s.site_content.order_steps.length !== 4) {
        s.site_content.order_steps = DEFAULT_STEPS;
      }
      if (!s.contact.faqs) {
        s.contact.faqs = [];
      }
      setSettings(s);
    }
    setCategories(data.categories || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'mascot' | 'qr'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setUploadingField(target);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'product-images');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'อัปโหลดรูปภาพไม่สำเร็จ', 'error');
        return;
      }
      const url = data.publicUrl || data.previewUrl;
      if (target === 'mascot') {
        setSettings({
          ...settings,
          site_content: { ...settings.site_content, mascot_image_url: url },
        });
        showToast('อัปโหลดรูปมาสคอตแล้ว อย่าลืมกด "บันทึกทั้งหมด"');
      } else {
        setSettings({
          ...settings,
          payment: { ...settings.payment, qr_image_url: url },
        });
        showToast('อัปโหลดรูป QR PromptPay แล้ว อย่าลืมกด "บันทึกทั้งหมด"');
      }
    } catch {
      showToast('เกิดข้อผิดพลาดระหว่างอัปโหลดรูป', 'error');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowLineToken(false);
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings, categories }),
      });
      if (!res.ok) {
        showToast('บันทึกการตั้งค่าไม่สำเร็จ', 'error');
        return;
      }
      showToast('บันทึกเนื้อหาเว็บไซต์และข้อมูลทั้งหมดลงฐานข้อมูลเรียบร้อยแล้ว');
    } catch {
      showToast('เกิดข้อผิดพลาดในการบันทึก', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <p className="py-12 text-center text-sm text-ink/65">กำลังโหลดข้อมูลการตั้งค่า...</p>;
  }

  const sc = settings.site_content;
  const highlights = sc.hero_highlights || DEFAULT_HIGHLIGHTS;
  const steps = sc.order_steps || DEFAULT_STEPS;
  const faqs = settings.contact.faqs || [];

  const updateSite = (patch: Partial<AllSettings['site_content']>) =>
    setSettings({ ...settings, site_content: { ...settings.site_content, ...patch } });

  const updateContact = (patch: Partial<AllSettings['contact']>) =>
    setSettings({ ...settings, contact: { ...settings.contact, ...patch } });

  const updatePayment = (patch: Partial<AllSettings['payment']>) =>
    setSettings({ ...settings, payment: { ...settings.payment, ...patch } });

  const TABS: { id: ContentTab; label: string; icon: React.ElementType }[] = [
    { id: 'brand', label: 'แบรนด์ / หน้าแรก / มาสคอต / สถิติ', icon: Sparkles },
    { id: 'zones_steps', label: '3 โซนสินค้า & 4 ขั้นตอนสั่งซื้อ', icon: Layers },
    { id: 'payment', label: 'บัญชีโอนเงิน & แจ้งเตือน LINE', icon: Landmark },
    { id: 'contact_faq', label: 'ติดต่อ / โซเชียล / FAQ', icon: Phone },
  ];

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            จัดการเนื้อหาเว็บไซต์ทั้งหมด
          </h1>
          <p className="text-sm text-ink/70">
            แก้ไขข้อความ รูปมาสคอต สถิติ โซนสินค้า ขั้นตอนสั่งซื้อ บัญชีโอนเงิน ช่องทางติดต่อ และ FAQ ได้ครบทุกจุด
          </p>
        </div>
        <Button type="submit" loading={saving} withButterfly>
          <Save className="h-4 w-4" />
          บันทึกทั้งหมด
        </Button>
      </div>

      {/* Quick shortcut to Artists management */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-ink/60">จัดการเนื้อหาอื่นๆ:</span>
        <Link
          href="/admin/artists"
          className="inline-flex items-center gap-1 rounded-full border border-mint-200 bg-white/80 px-3 py-1 font-medium text-emerald-800 hover:border-emerald-500"
        >
          <span>โปรไฟล์นักวาด & เจ้าของร้าน</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
        <Link
          href="/admin/types"
          className="inline-flex items-center gap-1 rounded-full border border-mint-200 bg-white/80 px-3 py-1 font-medium text-emerald-800 hover:border-emerald-500"
        >
          <span>ประเภทสินค้า</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 rounded-full border border-mint-200 bg-white/80 px-3 py-1 font-medium text-emerald-800 hover:border-emerald-500"
        >
          <span>สินค้าทั้งหมด</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-emerald-soft'
                  : 'border-mint-200 bg-white/80 text-ink hover:border-emerald-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: BRAND, HERO, MASCOT, ABOUT, STATS, FOOTER ================= */}
      {activeTab === 'brand' && (
        <div className="space-y-6">
          {/* Brand Identity & Splash & Hero */}
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <Sparkles className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">
                ชื่อแบรนด์, หน้าโหลดเปิดตัว &amp; ส่วนหัวหน้าแรก (Hero)
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">ชื่อร้านหลัก</label>
                <input
                  value={sc.shop_name}
                  onChange={(e) => updateSite({ shop_name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  คำประดับภาษาญี่ปุ่น
                </label>
                <input
                  value={sc.shop_name_jp}
                  onChange={(e) => updateSite({ shop_name_jp: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 font-jp text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  คำโปรยอังกฤษใต้ชื่อร้าน
                </label>
                <input
                  value={sc.brand_subtitle || ''}
                  onChange={(e) => updateSite({ brand_subtitle: e.target.value })}
                  placeholder="DREAMCATCHER ATELIER"
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  ข้อความหน้าโหลดเปิดตัว (Splash Screen)
                </label>
                <input
                  value={sc.splash_tagline || ''}
                  onChange={(e) => updateSite({ splash_tagline: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  ป้ายแถบบนหน้า Hero
                </label>
                <input
                  value={sc.hero_badge || ''}
                  onChange={(e) => updateSite({ hero_badge: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  สโลแกนหน้า Hero
                </label>
                <input
                  value={sc.hero_slogan}
                  onChange={(e) => updateSite({ hero_slogan: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
            </div>

            {/* Hero 3 Highlights */}
            <div className="mt-5 border-t border-mint-200/70 pt-5">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-800">จุดเด่นใต้ปุ่ม Hero</p>
                <button
                  type="button"
                  onClick={() =>
                    updateSite({
                      hero_highlights: [...highlights, { title: 'จุดเด่นใหม่', subtitle: 'คำอธิบายสั้นๆ' }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  เพิ่มจุดเด่น
                </button>
              </div>
              <div className="space-y-2">
                {highlights.map((hl, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-12">
                    <input
                      value={hl.title}
                      onChange={(e) => {
                        const next = [...highlights];
                        next[idx] = { ...hl, title: e.target.value };
                        updateSite({ hero_highlights: next });
                      }}
                      placeholder="หัวข้อเด่น (เช่น 100%)"
                      className="h-9 rounded-xl border border-mint-200 bg-white px-3 text-xs sm:col-span-4"
                    />
                    <input
                      value={hl.subtitle}
                      onChange={(e) => {
                        const next = [...highlights];
                        next[idx] = { ...hl, subtitle: e.target.value };
                        updateSite({ hero_highlights: next });
                      }}
                      placeholder="คำอธิบาย"
                      className="h-9 rounded-xl border border-mint-200 bg-white px-3 text-xs sm:col-span-7"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSite({ hero_highlights: highlights.filter((_, i) => i !== idx) })
                      }
                      aria-label="ลบจุดเด่น"
                      className="flex h-9 items-center justify-center rounded-xl text-rose-700 hover:bg-blush/60 sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Mascot Image & Caption */}
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <Upload className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">รูปภาพและข้อความมาสคอตประจำร้าน</h2>
            </div>
            <div className="grid items-start gap-5 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <div className="relative aspect-[3/4] w-full max-w-[200px] overflow-hidden rounded-2xl border border-mint-200 bg-forest-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sc.mascot_image_url || '/images/mascot.jpg'}
                    alt="พรีวิวมาสคอต"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/40 bg-mint-100 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingField === 'mascot' ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปมาสคอตใหม่'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleImageUpload(e, 'mascot')}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="space-y-3 sm:col-span-8">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    URL รูปภาพมาสคอต
                  </label>
                  <input
                    value={sc.mascot_image_url || ''}
                    onChange={(e) => updateSite({ mascot_image_url: e.target.value })}
                    placeholder="/images/mascot.jpg"
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    ชื่อมาสคอต (แสดงใต้กรอบรูป Hero &amp; About)
                  </label>
                  <input
                    value={sc.mascot_name || ''}
                    onChange={(e) => updateSite({ mascot_name: e.target.value })}
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    คำบรรยายใต้ชื่อมาสคอต
                  </label>
                  <input
                    value={sc.mascot_caption || ''}
                    onChange={(e) => updateSite({ mascot_caption: e.target.value })}
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* About & Stats & Footer */}
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <FileText className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">
                ส่วนแนะนำร้าน, ตัวเลขสถิติ &amp; ท้ายเว็บไซต์ (Footer)
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  หัวข้อแนะนำร้าน
                </label>
                <input
                  value={sc.about_title}
                  onChange={(e) => updateSite({ about_title: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  เนื้อหาแนะนำร้าน
                </label>
                <textarea
                  rows={3}
                  value={sc.about_description}
                  onChange={(e) => updateSite({ about_description: e.target.value })}
                  className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
                />
              </div>

              {/* 3 Editable Stats */}
              <div className="grid gap-3 rounded-2xl border border-mint-200 bg-mint-50/70 p-4 sm:col-span-2 sm:grid-cols-3">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-emerald-800">สถิติช่องที่ 1</label>
                  <input
                    type="number"
                    min={0}
                    value={sc.stat_artworks}
                    onChange={(e) => updateSite({ stat_artworks: Number(e.target.value) })}
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm font-semibold"
                  />
                  <input
                    value={sc.stat_artworks_label || ''}
                    onChange={(e) => updateSite({ stat_artworks_label: e.target.value })}
                    placeholder="ป้ายชื่อ เช่น ผลงานต้นฉบับ"
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-emerald-800">สถิติช่องที่ 2</label>
                  <input
                    type="number"
                    min={0}
                    value={sc.stat_preorders}
                    onChange={(e) => updateSite({ stat_preorders: Number(e.target.value) })}
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm font-semibold"
                  />
                  <input
                    value={sc.stat_preorders_label || ''}
                    onChange={(e) => updateSite({ stat_preorders_label: e.target.value })}
                    placeholder="ป้ายชื่อ เช่น รอบพรีออเดอร์"
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-emerald-800">สถิติช่องที่ 3</label>
                  <input
                    type="number"
                    min={0}
                    value={sc.stat_dreamers}
                    onChange={(e) => updateSite({ stat_dreamers: Number(e.target.value) })}
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm font-semibold"
                  />
                  <input
                    value={sc.stat_dreamers_label || ''}
                    onChange={(e) => updateSite({ stat_dreamers_label: e.target.value })}
                    placeholder="ป้ายชื่อ เช่น นักสะสมความฝัน"
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-xs"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  คำอธิบายท้ายเว็บไซต์ (Footer)
                </label>
                <textarea
                  rows={2}
                  value={sc.footer_description || ''}
                  onChange={(e) => updateSite({ footer_description: e.target.value })}
                  className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  ข้อความลิขสิทธิ์ท้ายเว็บ (Copyright)
                </label>
                <input
                  value={sc.footer_copyright || ''}
                  onChange={(e) => updateSite({ footer_copyright: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 2: 3 ZONES & 4 ORDER STEPS ================= */}
      {activeTab === 'zones_steps' && (
        <div className="space-y-6">
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <Layers className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">
                ข้อความการ์ด 3 โซนสินค้าหน้าแรก (พรีออเดอร์ / แจกฟรี / พร้อมส่ง)
              </h2>
            </div>

            <div className="space-y-4">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-600/15 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                      โซน: {cat.zone}
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-emerald-800">
                        ชื่อโซน
                      </label>
                      <input
                        value={cat.name_th}
                        onChange={(e) => {
                          const next = [...categories];
                          next[idx] = { ...cat, name_th: e.target.value };
                          setCategories(next);
                        }}
                        className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-emerald-800">
                        คำโปรยรอง
                      </label>
                      <input
                        value={cat.subtitle_th}
                        onChange={(e) => {
                          const next = [...categories];
                          next[idx] = { ...cat, subtitle_th: e.target.value };
                          setCategories(next);
                        }}
                        className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-emerald-800">
                        คำอธิบายโซน
                      </label>
                      <textarea
                        rows={2}
                        value={cat.description_th}
                        onChange={(e) => {
                          const next = [...categories];
                          next[idx] = { ...cat, description_th: e.target.value };
                          setCategories(next);
                        }}
                        className="w-full rounded-xl border border-mint-200 bg-white p-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <FileText className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">4 ขั้นตอนการสั่งซื้อหน้าแรก</h2>
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-semibold text-emerald-800">หัวข้อใหญ่ส่วนขั้นตอน</label>
              <input
                value={sc.order_steps_title || ''}
                onChange={(e) => updateSite({ order_steps_title: e.target.value })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {steps.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4 space-y-2.5"
                >
                  <p className="text-xs font-bold text-emerald-800">ขั้นตอนที่ 0{idx + 1}</p>
                  <input
                    value={st.title}
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx] = { ...st, title: e.target.value };
                      updateSite({ order_steps: next });
                    }}
                    placeholder="หัวข้อขั้นตอน"
                    className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm font-medium"
                  />
                  <textarea
                    rows={2}
                    value={st.desc}
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx] = { ...st, desc: e.target.value };
                      updateSite({ order_steps: next });
                    }}
                    placeholder="รายละเอียดขั้นตอน"
                    className="w-full rounded-xl border border-mint-200 bg-white p-2.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 3: PAYMENT, SHIPPING & LINE NOTIFICATION ================= */}
      {activeTab === 'payment' && (
        <div className="space-y-6">
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <Landmark className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">ข้อมูลบัญชีชำระเงินและค่าจัดส่ง</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">ชื่อธนาคาร</label>
                <input
                  value={settings.payment.bank_name}
                  onChange={(e) => updatePayment({ bank_name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">เลขที่บัญชี</label>
                <input
                  value={settings.payment.account_number}
                  onChange={(e) => updatePayment({ account_number: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">ชื่อบัญชี</label>
                <input
                  value={settings.payment.account_name}
                  onChange={(e) => updatePayment({ account_name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  รูปภาพ QR PromptPay (อัปโหลดหรือวาง URL)
                </label>
                <div className="flex gap-2">
                  <input
                    value={settings.payment.qr_image_url || ''}
                    onChange={(e) => updatePayment({ qr_image_url: e.target.value })}
                    placeholder="/api/media/... หรือ https://..."
                    className="h-10 flex-1 rounded-xl border border-mint-200 bg-white px-3 text-sm"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-mint-100 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-600 hover:text-white">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingField === 'qr' ? '...' : 'อัปโหลด'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleImageUpload(e, 'qr')}
                      className="sr-only"
                    />
                  </label>
                </div>
                {settings.payment.qr_image_url && (
                  <div className="mt-2 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={settings.payment.qr_image_url}
                      alt="พรีวิว QR"
                      className="h-20 w-20 rounded-xl border border-mint-200 bg-white object-contain p-1"
                    />
                    <button
                      type="button"
                      onClick={() => updatePayment({ qr_image_url: '' })}
                      className="text-xs font-medium text-rose-700 hover:underline"
                    >
                      ลบรูป QR
                    </button>
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  ค่าจัดส่งพื้นฐาน (บาท)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.payment.shipping_fee}
                  onChange={(e) => updatePayment({ shipping_fee: Number(e.target.value) })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  ยอดขั้นต่ำส่งฟรี (บาท)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.payment.free_shipping_threshold}
                  onChange={(e) => updatePayment({ free_shipping_threshold: Number(e.target.value) })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  หมายเหตุหน้าโอนเงิน
                </label>
                <textarea
                  rows={2}
                  value={settings.payment.payment_note}
                  onChange={(e) => updatePayment({ payment_note: e.target.value })}
                  className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* LINE Order & Slip Notification Settings */}
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-800">
                <BellRing className="h-5 w-5" />
                <div>
                  <h2 className="font-serif text-lg font-bold text-ink">
                    แจ้งเตือนออเดอร์ใหม่พร้อมรูปสลิปโอนเงินเข้า LINE
                  </h2>
                  <p className="text-xs text-ink/70">
                    เมื่อลูกค้าสั่งซื้อสินค้า ระบบจะส่งรายละเอียดออเดอร์พร้อมรูปภาพสลิปโอนเงินเข้าแชท LINE ทันที
                  </p>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                loading={testingLine}
                onClick={handleTestLine}
              >
                <Send className="h-3.5 w-3.5" />
                <span>ทดสอบส่งแจ้งเตือน + รูปสลิปเข้า LINE</span>
              </Button>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2.5 rounded-2xl border border-mint-200 bg-mint-50/70 p-3.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(settings.payment.line_notify_enabled)}
                  onChange={(e) => updatePayment({ line_notify_enabled: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>เปิดใช้งานการแจ้งเตือนเข้า LINE อัตโนมัติเมื่อมีคำสั่งซื้อใหม่</span>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    LINE Channel Access Token (Long-lived จาก LINE Messaging API) *
                  </label>
                  <div className="relative">
                    <input
                      type={showLineToken ? 'text' : 'password'}
                      value={settings.payment.line_channel_access_token || ''}
                      onChange={(e) =>
                        updatePayment({ line_channel_access_token: e.target.value })
                      }
                      placeholder="วาง Channel Access Token ที่ได้จาก LINE Developers Console..."
                      className="h-10 w-full rounded-xl border border-mint-200 bg-white pl-3 pr-10 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLineToken((prev) => !prev)}
                      aria-label={showLineToken ? 'ซ่อน Token' : 'แสดง Token'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700"
                    >
                      {showLineToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    LINE User ID หรือ Group ID ผู้รับแจ้งเตือน (เว้นว่างได้ — หากเว้นว่างระบบจะส่งหาแอดมินทุกคนที่แอดบอทไว้)
                  </label>
                  <input
                    value={settings.payment.line_target_id || ''}
                    onChange={(e) => updatePayment({ line_target_id: e.target.value })}
                    placeholder="เช่น U1234567890abcdef... หรือ C1234567890abcdef... (หรือเว้นว่างไว้)"
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-mint-200 bg-white/80 p-4 text-xs leading-relaxed text-ink/75 space-y-1.5">
                <p className="font-semibold text-emerald-800">
                  วิธีเชื่อมแจ้งเตือนเข้า LINE (ใช้เวลา 1 นาที ฟรี 100%):
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    เข้าเว็บ <strong>LINE Developers Console</strong> (developers.line.biz) → สร้าง{' '}
                    <strong>Messaging API Channel</strong> แล้วสแกน QR เพิ่มบอทเป็นเพื่อน
                  </li>
                  <li>
                    ที่แท็บ <strong>Messaging API</strong> กดปุ่ม Issue ที่หัวข้อ{' '}
                    <strong>Channel access token (long-lived)</strong> แล้วคัดลอกมาวางในช่องด้านบน
                  </li>
                  <li>
                    (ทางเลือก) หากต้องการส่งเฉพาะแชทตัวเองหรือกลุ่ม ให้คัดลอก <strong>Your user ID</strong>{' '}
                    (ขึ้นต้นด้วย <code>U...</code> จากแท็บ Basic settings) มาใส่ หรือตั้งค่า Webhook URL เป็น{' '}
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/api/webhooks/line`;
                        navigator.clipboard.writeText(url);
                        showToast(`คัดลอก Webhook URL (${url}) แล้ว`);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-mint-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 hover:bg-emerald-600 hover:text-white"
                    >
                      <span>/api/webhooks/line</span>
                      <Copy className="h-3 w-3" />
                    </button>{' '}
                    แล้วทักแชทบอท 1 ครั้ง ระบบจะดึงรหัสแชทให้อัตโนมัติครับ
                  </li>
                </ol>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 4: CONTACT, FOOTER SOCIALS & FAQ ================= */}
      {activeTab === 'contact_faq' && (
        <div className="space-y-6">
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-2 text-emerald-800">
              <Phone className="h-5 w-5" />
              <h2 className="font-serif text-lg font-bold text-ink">
                ช่องทางติดต่อ &amp; ลิงก์โซเชียลท้ายเว็บ
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  หัวข้อหน้าติดต่อ
                </label>
                <input
                  value={settings.contact.contact_heading || ''}
                  onChange={(e) => updateContact({ contact_heading: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  คำอธิบายหน้าติดต่อ
                </label>
                <textarea
                  rows={2}
                  value={settings.contact.contact_description || ''}
                  onChange={(e) => updateContact({ contact_description: e.target.value })}
                  className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">อีเมลติดต่อ</label>
                <input
                  value={settings.contact.email}
                  onChange={(e) => updateContact({ email: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">LINE ID</label>
                <input
                  value={settings.contact.line_id}
                  onChange={(e) => updateContact({ line_id: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-emerald-800">เวลาตอบแชท</label>
                <input
                  value={settings.contact.hours}
                  onChange={(e) => updateContact({ hours: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">X (Twitter) ชื่อบัญชี</label>
                <input
                  value={settings.contact.x_handle}
                  onChange={(e) => updateContact({ x_handle: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">X (Twitter) ลิงก์ URL</label>
                <input
                  value={settings.contact.x_url || ''}
                  onChange={(e) => updateContact({ x_url: e.target.value })}
                  placeholder="https://x.com/..."
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">Instagram ชื่อบัญชี</label>
                <input
                  value={settings.contact.instagram}
                  onChange={(e) => updateContact({ instagram: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">Instagram ลิงก์ URL</label>
                <input
                  value={settings.contact.instagram_url || ''}
                  onChange={(e) => updateContact({ instagram_url: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">Facebook ชื่อเพจ</label>
                <input
                  value={settings.contact.facebook}
                  onChange={(e) => updateContact({ facebook: e.target.value })}
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">Facebook ลิงก์ URL</label>
                <input
                  value={settings.contact.facebook_url || ''}
                  onChange={(e) => updateContact({ facebook_url: e.target.value })}
                  placeholder="https://facebook.com/..."
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  Discord (ชื่อเซิร์ฟเวอร์ / ชื่อผู้ใช้)
                </label>
                <input
                  value={settings.contact.discord || ''}
                  onChange={(e) => updateContact({ discord: e.target.value })}
                  placeholder="เช่น Suichou Community หรือ @suichou"
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  Discord ลิงก์ URL (Invite Link)
                </label>
                <input
                  value={settings.contact.discord_url || ''}
                  onChange={(e) => updateContact({ discord_url: e.target.value })}
                  placeholder="https://discord.gg/..."
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Editable FAQ List */}
          <section className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-800">
                <HelpCircle className="h-5 w-5" />
                <h2 className="font-serif text-lg font-bold text-ink">คำถามที่พบบ่อย (FAQ หน้าติดต่อ)</h2>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  updateContact({
                    faqs: [...faqs, { q: '', a: '' } as FaqItem],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มคำถาม FAQ
              </Button>
            </div>

            {faqs.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink/60">
                ยังไม่มีคำถาม FAQ กด &quot;เพิ่มคำถาม FAQ&quot; ด้านบนเพื่อเพิ่มได้เลย
              </p>
            ) : (
              <div className="space-y-3">
                {faqs.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-emerald-800">
                        คำถามที่ {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateContact({ faqs: faqs.filter((_, i) => i !== idx) })}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-rose-700 hover:bg-blush/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        ลบ
                      </button>
                    </div>
                    <input
                      value={item.q}
                      onChange={(e) => {
                        const next = [...faqs];
                        next[idx] = { ...item, q: e.target.value };
                        updateContact({ faqs: next });
                      }}
                      placeholder="คำถาม..."
                      className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm font-medium"
                    />
                    <textarea
                      rows={2}
                      value={item.a}
                      onChange={(e) => {
                        const next = [...faqs];
                        next[idx] = { ...item, a: e.target.value };
                        updateContact({ faqs: next });
                      }}
                      placeholder="คำตอบ..."
                      className="w-full rounded-xl border border-mint-200 bg-white p-2.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </form>
  );
}
