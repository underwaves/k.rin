'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  EyeOff,
  Star,
} from 'lucide-react';
import type { Product, ProductType, ZoneType } from '@/types/database';
import { formatPrice, ZONE_META } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ImageUploader, type UploadedImageItem } from '@/components/admin/ImageUploader';
import { useToast } from '@/components/ui/ToastProvider';

interface ProductFormState {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  zone: ZoneType;
  product_type_id: string;
  price: number;
  stock: number;
  variantsText: string;
  preorder_start: string;
  preorder_end: string;
  estimated_ship_date: string;
  is_digital: boolean;
  is_featured: boolean;
  is_active: boolean;
  images: UploadedImageItem[];
  digitalFile: {
    file_name: string;
    storage_path: string;
    file_size: number;
    mime_type: string;
  } | null;
}

const EMPTY_FORM: ProductFormState = {
  title: '',
  slug: '',
  subtitle: '',
  description: '',
  zone: 'preorder',
  product_type_id: '',
  price: 290,
  stock: 20,
  variantsText: '',
  preorder_start: '',
  preorder_end: '',
  estimated_ship_date: '',
  is_digital: false,
  is_featured: false,
  is_active: true,
  images: [],
  digitalFile: null,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [types, setTypes] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, typeRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/admin/types'),
      ]);
      const prodJson = await prodRes.json();
      const typeJson = await typeRes.json();
      setProducts(prodJson.products || []);
      setTypes(typeJson.types || []);
    } catch {
      showToast('โหลดรายการสินค้าไม่สำเร็จ', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      product_type_id: types[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      subtitle: p.subtitle || '',
      description: p.description || '',
      zone: p.zone,
      product_type_id: p.product_type_id || '',
      price: p.price,
      stock: p.stock,
      variantsText: (p.variants || []).join(', '),
      preorder_start: p.preorder_start ? p.preorder_start.slice(0, 10) : '',
      preorder_end: p.preorder_end ? p.preorder_end.slice(0, 10) : '',
      estimated_ship_date: p.estimated_ship_date || '',
      is_digital: p.is_digital,
      is_featured: p.is_featured,
      is_active: p.is_active,
      images: (p.images || []).map((img, i) => ({
        url: img.url,
        alt_text: img.alt_text,
        sort_order: i,
      })),
      digitalFile: p.files?.[0]
        ? {
            file_name: p.files[0].file_name,
            storage_path: p.files[0].storage_path,
            file_size: p.files[0].file_size,
            mime_type: p.files[0].mime_type,
          }
        : null,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const rawSlug = form.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/-{2,}/g, '-')
        .replace(/^-+|-+$/g, '');
      const titleSlug = form.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/-{2,}/g, '-')
        .replace(/^-+|-+$/g, '');
      const finalSlug =
        rawSlug.length >= 2
          ? rawSlug
          : titleSlug.length >= 2
            ? titleSlug
            : `item-${Date.now().toString(36)}`;

      const payload = {
        id: form.id,
        title: form.title,
        slug: finalSlug,
        subtitle: form.subtitle,
        description: form.description,
        zone: form.zone,
        product_type_id: form.product_type_id || null,
        price: form.zone === 'giveaway' ? 0 : Number(form.price),
        stock: Number(form.stock),
        variants: form.variantsText
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean),
        preorder_start: form.preorder_start ? new Date(form.preorder_start).toISOString() : null,
        preorder_end: form.preorder_end ? new Date(form.preorder_end).toISOString() : null,
        estimated_ship_date: form.estimated_ship_date || null,
        is_digital: form.is_digital,
        is_featured: form.is_featured,
        is_active: form.is_active,
        images: form.images,
        digitalFile: form.digitalFile || undefined,
      };

      const res = await fetch('/api/admin/products', {
        method: form.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'บันทึกสินค้าไม่สำเร็จ', 'error');
        return;
      }
      showToast(form.id ? 'อัปเดตสินค้าเรียบร้อยแล้ว' : 'เพิ่มสินค้าใหม่เรียบร้อยแล้ว');
      setModalOpen(false);
      loadData();
    } catch {
      showToast('เกิดข้อผิดพลาดในการบันทึก', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(deleteTarget.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showToast(`ลบ "${deleteTarget.title}" แล้ว`);
      setDeleteTarget(null);
      loadData();
    } else {
      showToast('ลบสินค้าไม่สำเร็จ', 'error');
    }
  };

  const filtered = products.filter((p) => {
    if (zoneFilter !== 'all' && p.zone !== zoneFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!p.title.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">จัดการสินค้า</h1>
          <p className="text-sm text-ink/70">
            เพิ่ม แก้ไข ตั้งรอบพรีออเดอร์ อัปโหลดรูปหลายรูป และจัดการไฟล์ดิจิทัล
          </p>
        </div>
        <Button onClick={openCreate} withButterfly>
          <Plus className="h-4 w-4" />
          เพิ่มสินค้าใหม่
        </Button>
      </div>

      {/* Filters */}
      <div className="glass-card flex flex-wrap items-center gap-3 rounded-3xl p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/60" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อสินค้า หรือ slug..."
            className="h-10 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm"
          />
        </div>
        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="h-10 rounded-2xl border border-mint-200 bg-white px-3.5 text-sm"
        >
          <option value="all">ทุกโซน</option>
          <option value="preorder">พรีออเดอร์</option>
          <option value="giveaway">แจกฟรี</option>
          <option value="sale">พร้อมส่ง</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden rounded-3xl p-5">
        {loading ? (
          <p className="py-10 text-center text-sm text-ink/65">กำลังโหลดข้อมูลสินค้า...</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="font-serif text-lg font-bold text-ink">
              {products.length === 0 ? 'ยังไม่มีสินค้าในระบบ' : 'ไม่พบสินค้าที่ตรงกับคำค้นหา'}
            </p>
            <p className="mt-1.5 max-w-md text-xs text-ink/65">
              {products.length === 0
                ? 'กดปุ่ม "เพิ่มสินค้าใหม่" เพื่อลงสินค้าเข้าหน้าร้าน (พรีออเดอร์ / แจกฟรี / พร้อมส่ง)'
                : 'ลองล้างคำค้นหาหรือเปลี่ยนโซนสินค้าดูอีกครั้ง'}
            </p>
            {products.length === 0 && (
              <Button className="mt-4" onClick={openCreate} withButterfly>
                <Plus className="h-4 w-4" />
                เพิ่มสินค้าชิ้นแรก
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-mint-200 text-xs text-emerald-800/80">
                  <th className="pb-3 font-semibold">สินค้า</th>
                  <th className="pb-3 font-semibold">โซน</th>
                  <th className="pb-3 font-semibold">ประเภท</th>
                  <th className="pb-3 font-semibold">ราคา</th>
                  <th className="pb-3 font-semibold">สต็อก</th>
                  <th className="pb-3 font-semibold">แสดงผล</th>
                  <th className="pb-3 text-right font-semibold">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mint-200/60">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-mint-100/30">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.images?.[0]?.url || '/artworks/prod-preorder-standee.svg'}
                          alt={p.title}
                          className="h-12 w-12 shrink-0 rounded-xl bg-mint-100 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate font-semibold text-ink">{p.title}</p>
                            {p.is_featured && (
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            )}
                          </div>
                          <p className="truncate text-xs text-ink/55">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <Badge className={ZONE_META[p.zone].badgeClass}>
                        {ZONE_META[p.zone].label}
                      </Badge>
                    </td>
                    <td className="py-3 text-xs text-ink/80">
                      {p.product_type?.name_th || '-'}
                    </td>
                    <td className="py-3 font-serif font-bold text-emerald-800">
                      {formatPrice(p.price, p.zone)}
                    </td>
                    <td className="py-3 text-xs">
                      {p.is_digital ? 'ดิจิทัล' : `${p.stock} ชิ้น`}
                    </td>
                    <td className="py-3">
                      {p.is_active ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <Eye className="h-3.5 w-3.5" />
                          เปิดแสดง
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-ink/45">
                          <EyeOff className="h-3.5 w-3.5" />
                          ซ่อนไว้
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                          <Pencil className="h-3.5 w-3.5" />
                          แก้ไข
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(p)}
                          className="text-rose-700 hover:bg-blush/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ชื่อสินค้า *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                Slug (ลิงก์สินค้า — เว้นว่างได้ ระบบสร้างให้อัตโนมัติ)
              </label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="เช่น standee-suichou (หรือเว้นว่างไว้)"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">โซนสินค้า *</label>
              <select
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value as ZoneType })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              >
                <option value="preorder">พรีออเดอร์</option>
                <option value="giveaway">แจกฟรี</option>
                <option value="sale">พร้อมส่ง</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ประเภทสินค้า
              </label>
              <select
                value={form.product_type_id}
                onChange={(e) => setForm({ ...form, product_type_id: e.target.value })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              >
                <option value="">-- เลือกประเภท --</option>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name_th}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ราคา (บาท) {form.zone === 'giveaway' && '(หมวดแจกจะตั้งเป็น 0 อัตโนมัติ)'}
              </label>
              <input
                type="number"
                min={0}
                disabled={form.zone === 'giveaway'}
                value={form.zone === 'giveaway' ? 0 : form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm disabled:opacity-50"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                จำนวนสต็อก
              </label>
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                วันเปิดพรีออเดอร์
              </label>
              <input
                type="date"
                value={form.preorder_start}
                onChange={(e) => setForm({ ...form, preorder_start: e.target.value })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                วันปิดพรีออเดอร์
              </label>
              <input
                type="date"
                value={form.preorder_end}
                onChange={(e) => setForm({ ...form, preorder_end: e.target.value })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                วันที่คาดว่าจะได้รับ / จัดส่ง
              </label>
              <input
                value={form.estimated_ship_date}
                onChange={(e) => setForm({ ...form, estimated_ship_date: e.target.value })}
                placeholder="เช่น กลางเดือนหน้า หรือ พร้อมจัดส่งภายใน 1-2 วัน"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ตัวเลือกสินค้า (คั่นด้วยเครื่องหมายจุลภาค ,)
              </label>
              <input
                value={form.variantsText}
                onChange={(e) => setForm({ ...form, variantsText: e.target.value })}
                placeholder="รุ่นปกติ, รุ่นพิเศษ + ฉากหลัง"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-emerald-800">คำโปรยสั้นๆ</label>
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-emerald-800">รายละเอียดเต็ม</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-5 rounded-2xl border border-mint-200 bg-white/80 p-3.5 text-xs font-medium">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <span>เปิดแสดงผลหน้าร้าน</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <span>สินค้าแนะนำ (แสดงใน Carousel หน้าแรก)</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_digital}
                onChange={(e) => setForm({ ...form, is_digital: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <span>สินค้าดิจิทัล (เช่น Wallpaper ดาวน์โหลด)</span>
            </label>
          </div>

          {/* Images & Digital File Uploader */}
          <div>
            <p className="mb-2 text-xs font-semibold text-emerald-800">รูปภาพสินค้า & ไฟล์แนบ</p>
            <ImageUploader
              images={form.images}
              onChange={(images) => setForm({ ...form, images })}
              showDigitalUpload={form.is_digital}
              digitalFile={form.digitalFile}
              onDigitalFileChange={(digitalFile) => setForm({ ...form, digitalFile })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" loading={saving}>
              {form.id ? 'บันทึกการแก้ไข' : 'สร้างสินค้าใหม่'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบสินค้า"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-ink/80">
          คุณแน่ใจหรือไม่ว่าต้องการลบสินค้า{' '}
          <strong className="text-ink">&quot;{deleteTarget?.title}&quot;</strong>?
          การลบจะไม่สามารถกู้คืนได้
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            ยกเลิก
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            ยืนยันลบสินค้า
          </Button>
        </div>
      </Modal>
    </div>
  );
}
