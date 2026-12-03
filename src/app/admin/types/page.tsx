'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import type { ProductType } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminProductTypesPage() {
  const { showToast } = useToast();
  const [types, setTypes] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<ProductType> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductType | null>(null);

  const loadTypes = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/types');
    const data = await res.json();
    setTypes(data.types || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTypes();
  }, [loadTypes]);

  const openCreate = () => {
    setEditing({
      name_th: '',
      slug: '',
      description_th: '',
      icon_name: 'sparkles',
      is_digital: false,
      sort_order: types.length + 1,
      is_active: true,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch('/api/admin/types', {
      method: editing.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'บันทึกประเภทสินค้าไม่สำเร็จ', 'error');
      return;
    }
    showToast('บันทึกประเภทสินค้าเรียบร้อยแล้ว');
    setModalOpen(false);
    loadTypes();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/types?id=${encodeURIComponent(deleteTarget.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showToast('ลบประเภทสินค้าแล้ว');
      setDeleteTarget(null);
      loadTypes();
    } else {
      showToast('ลบไม่สำเร็จ', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">จัดการประเภทสินค้า</h1>
          <p className="text-sm text-ink/70">
            เพิ่มหรือแก้ไขประเภท เช่น Wallpaper, พวงกุญแจ, Standee, โปสการ์ด ฯลฯ
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          เพิ่มประเภทใหม่
        </Button>
      </div>

      <div className="glass-card rounded-3xl p-5">
        {loading ? (
          <p className="py-8 text-center text-sm text-ink/65">กำลังโหลด...</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {types.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-mint-200 bg-white/85 p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-lg font-bold text-ink">{t.name_th}</h2>
                    <span className="rounded-full bg-mint-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                      {t.is_digital ? 'ดิจิทัล' : 'พัสดุ'}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-ink/55">/{t.slug}</p>
                  <p className="mt-2 text-xs leading-relaxed text-ink/75">{t.description_th}</p>
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-mint-200/70 pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditing(t);
                      setModalOpen(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    แก้ไข
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(t)}
                    className="text-rose-700 hover:bg-blush/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing?.id ? 'แก้ไขประเภทสินค้า' : 'เพิ่มประเภทสินค้าใหม่'}
        maxWidthClass="max-w-lg"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ชื่อประเภท (ไทย/อังกฤษ) *
              </label>
              <input
                required
                value={editing.name_th || ''}
                onChange={(e) => setEditing({ ...editing, name_th: e.target.value })}
                placeholder="เช่น โปสการ์ด"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                Slug (ลิงก์ประเภท — เว้นว่างได้ ระบบสร้างให้อัตโนมัติ)
              </label>
              <input
                value={editing.slug || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                  })
                }
                placeholder="postcard (หรือเว้นว่างไว้)"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">คำอธิบาย</label>
              <textarea
                rows={2}
                value={editing.description_th || ''}
                onChange={(e) => setEditing({ ...editing, description_th: e.target.value })}
                className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
              />
            </div>
            <div className="flex gap-5 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_digital)}
                  onChange={(e) => setEditing({ ...editing, is_digital: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>เป็นสินค้าดิจิทัล</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.is_active !== false}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>เปิดใช้งาน</span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                ยกเลิก
              </Button>
              <Button type="submit">บันทึก</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบประเภทสินค้า"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-ink/80">
          ต้องการลบประเภท <strong>&quot;{deleteTarget?.name_th}&quot;</strong> ใช่หรือไม่?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            ยกเลิก
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            ยืนยันลบ
          </Button>
        </div>
      </Modal>
    </div>
  );
}
