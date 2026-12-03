'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Palette,
  Store,
  ExternalLink,
  ImagePlus,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { Artist } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/ToastProvider';
import { validateUploadFile } from '@/lib/validation';

interface SocialLinkDraft {
  id?: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  is_active: boolean;
}

interface ArtistFormState {
  id?: string;
  name: string;
  role_title: string;
  bio: string;
  avatar_url: string;
  owner_type: 'artist' | 'shop_owner';
  is_active: boolean;
  sort_order: number;
  social_links: SocialLinkDraft[];
}

const PLATFORM_PRESETS = [
  { value: 'x', label: 'X (Twitter)' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'discord', label: 'Discord' },
  { value: 'pixiv', label: 'Pixiv' },
  { value: 'line', label: 'LINE Official' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'website', label: 'Website / อื่นๆ' },
];

export default function AdminArtistsPage() {
  const { showToast } = useToast();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Artist | null>(null);

  const [form, setForm] = useState<ArtistFormState>({
    name: '',
    role_title: '',
    bio: '',
    avatar_url: '',
    owner_type: 'artist',
    is_active: true,
    sort_order: 1,
    social_links: [],
  });

  const loadArtists = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/artists');
      const data = await res.json();
      setArtists(data.artists || []);
    } catch {
      showToast('โหลดรายชื่อนักวาดและเจ้าของร้านไม่สำเร็จ', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadArtists();
  }, [loadArtists]);

  const openCreate = (ownerType: 'artist' | 'shop_owner') => {
    setForm({
      name: '',
      role_title:
        ownerType === 'artist'
          ? 'นักวาดภาพประกอบ'
          : 'เจ้าของร้าน • ดูแลการจัดส่งและพรีออเดอร์',
      bio: '',
      avatar_url:
        ownerType === 'artist'
          ? '/artworks/artist-rinne.svg'
          : '/artworks/owner-studio.svg',
      owner_type: ownerType,
      is_active: true,
      sort_order: artists.length + 1,
      social_links: [
        {
          platform: ownerType === 'artist' ? 'x' : 'line',
          label: ownerType === 'artist' ? 'X (Twitter)' : 'LINE Official',
          handle: '@',
          url: ownerType === 'artist' ? 'https://x.com/' : 'https://line.me/',
          is_active: true,
        },
      ],
    });
    setModalOpen(true);
  };

  const openEdit = (artist: Artist) => {
    setForm({
      id: artist.id,
      name: artist.name,
      role_title: artist.role_title,
      bio: artist.bio,
      avatar_url: artist.avatar_url || '',
      owner_type: artist.owner_type,
      is_active: artist.is_active,
      sort_order: artist.sort_order,
      social_links: (artist.social_links || []).map((s) => ({
        id: s.id,
        platform: s.platform,
        label: s.label,
        handle: s.handle || '',
        url: s.url,
        is_active: s.is_active,
      })),
    });
    setModalOpen(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateUploadFile(file, 'product-images');
    if (err) {
      showToast(err, 'error');
      return;
    }
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'product-images');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'อัปโหลดรูปโปรไฟล์ไม่สำเร็จ', 'error');
      } else {
        setForm((prev) => ({ ...prev, avatar_url: data.publicUrl || data.previewUrl }));
        showToast('อัปโหลดรูปโปรไฟล์เรียบร้อยแล้ว');
      }
    } catch {
      showToast('เกิดข้อผิดพลาดระหว่างอัปโหลดรูป', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/artists', {
        method: form.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'บันทึกข้อมูลไม่สำเร็จ', 'error');
        return;
      }
      showToast(form.id ? 'บันทึกการแก้ไขเรียบร้อยแล้ว' : 'เพิ่มข้อมูลเรียบร้อยแล้ว');
      setModalOpen(false);
      loadArtists();
    } catch {
      showToast('เกิดข้อผิดพลาดในการบันทึก', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/artists?id=${encodeURIComponent(deleteTarget.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showToast(`ลบ "${deleteTarget.name}" เรียบร้อยแล้ว`);
      setDeleteTarget(null);
      loadArtists();
    } else {
      showToast('ลบไม่สำเร็จ', 'error');
    }
  };

  const illustrators = artists.filter((a) => a.owner_type === 'artist');
  const shopOwners = artists.filter((a) => a.owner_type === 'shop_owner');

  const renderGroup = (
    title: string,
    list: Artist[],
    ownerType: 'artist' | 'shop_owner',
    Icon: React.ComponentType<{ className?: string }>
  ) => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-emerald-800">
          <Icon className="h-5 w-5" />
          <h2 className="font-serif text-xl font-bold text-ink">
            {title} ({list.length})
          </h2>
        </div>
        <Button size="sm" onClick={() => openCreate(ownerType)}>
          <Plus className="h-4 w-4" />
          {ownerType === 'artist' ? 'เพิ่มนักวาด' : 'เพิ่มช่องทางเจ้าของร้าน'}
        </Button>
      </div>

      {list.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center text-sm text-ink/65">
          ยังไม่มีข้อมูลในหมวดนี้ กดปุ่มด้านบนเพื่อเพิ่มได้เลย
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((person) => (
            <article
              key={person.id}
              className="glass-card flex flex-col justify-between rounded-3xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        person.avatar_url ||
                        (ownerType === 'artist'
                          ? '/artworks/artist-rinne.svg'
                          : '/artworks/owner-studio.svg')
                      }
                      alt={person.name}
                      className="h-16 w-16 shrink-0 rounded-2xl border border-mint-200 bg-forest-900 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-ink">{person.name}</h3>
                        {person.is_active ? (
                          <Badge className="border-emerald-500/30 bg-mint-100 text-emerald-800">
                            <Eye className="h-3 w-3" />
                            แสดงผล
                          </Badge>
                        ) : (
                          <Badge className="border-mint-200 bg-white text-ink/55">
                            <EyeOff className="h-3 w-3" />
                            ซ่อนไว้
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs font-medium text-emerald-800/85">
                        {person.role_title}
                      </p>
                    </div>
                  </div>
                </div>

                {person.bio && (
                  <p className="mt-3 text-xs leading-relaxed text-ink/75">{person.bio}</p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(person.social_links || []).map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-mint-200 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-ink hover:border-emerald-500"
                    >
                      <span>{link.label}</span>
                      {link.handle && <span className="opacity-65">{link.handle}</span>}
                      <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-mint-200/70 pt-3">
                <Button size="sm" variant="outline" onClick={() => openEdit(person)}>
                  <Pencil className="h-3.5 w-3.5" />
                  แก้ไข
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeleteTarget(person)}
                  className="text-rose-700 hover:bg-blush/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  ลบ
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            จัดการนักวาด &amp; ช่องทางเจ้าของร้าน
          </h1>
          <p className="text-sm text-ink/70">
            เพิ่ม ลบ แก้ไขโปรไฟล์ เปลี่ยนรูปอวาตาร์ และจัดการลิงก์โซเชียลที่แสดงในหน้า /artists
          </p>
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-ink/65">กำลังโหลดข้อมูล...</p>
      ) : (
        <div className="space-y-8">
          {renderGroup('ช่องทางติดตามนักวาด', illustrators, 'artist', Palette)}
          {renderGroup('ช่องทางเจ้าของร้าน & ดูแลออเดอร์', shopOwners, 'shop_owner', Store)}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          form.id
            ? 'แก้ไขโปรไฟล์นักวาด / เจ้าของร้าน'
            : form.owner_type === 'artist'
              ? 'เพิ่มนักวาดใหม่'
              : 'เพิ่มช่องทางเจ้าของร้านใหม่'
        }
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Avatar Upload & Preview */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-mint-200 bg-white/85 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                form.avatar_url ||
                (form.owner_type === 'artist'
                  ? '/artworks/artist-rinne.svg'
                  : '/artworks/owner-studio.svg')
              }
              alt="ตัวอย่างรูปโปรไฟล์"
              className="h-20 w-20 shrink-0 rounded-2xl border border-mint-200 bg-forest-900 object-cover"
            />
            <div className="flex-1 space-y-2">
              <p className="text-xs font-semibold text-emerald-800">รูปโปรไฟล์ / อวาตาร์</p>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-mint-100 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-600 hover:text-white">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{uploadingAvatar ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปใหม่'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, avatar_url: '/images/mascot.jpg' })}
                  className="rounded-xl border border-mint-200 bg-white px-3 py-1.5 text-xs text-ink hover:bg-mint-100"
                >
                  ใช้รูปมาสคอตร้าน
                </button>
              </div>
              <input
                value={form.avatar_url}
                onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                placeholder="หรือวาง URL รูปภาพ (https://...)"
                className="h-9 w-full rounded-xl border border-mint-200 bg-white px-3 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">ประเภทหมวด *</label>
              <select
                value={form.owner_type}
                onChange={(e) =>
                  setForm({ ...form, owner_type: e.target.value as 'artist' | 'shop_owner' })
                }
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              >
                <option value="artist">นักวาด (แสดงฝั่งซ้าย)</option>
                <option value="shop_owner">เจ้าของร้าน &amp; ดูแลออเดอร์ (แสดงฝั่งขวา)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">ลำดับแสดงผล</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ชื่อนักวาด / ชื่อร้าน *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="เช่น รินเนะ (Rinne)"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                ตำแหน่ง / คำบรรยายสั้น
              </label>
              <input
                value={form.role_title}
                onChange={(e) => setForm({ ...form, role_title: e.target.value })}
                placeholder="นักวาดหลัก • ผู้ถักทอความฝัน"
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                คำแนะนำตัว (Bio)
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>เปิดแสดงผลบนหน้าเว็บไซต์</span>
          </label>

          {/* Social Links Manager */}
          <div className="space-y-2.5 rounded-2xl border border-mint-200 bg-white/80 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-emerald-800">
                ลิงก์โซเชียล ({form.social_links.length} ช่องทาง)
              </p>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    social_links: [
                      ...form.social_links,
                      {
                        platform: 'x',
                        label: 'X (Twitter)',
                        handle: '@',
                        url: 'https://x.com/',
                        is_active: true,
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl bg-mint-100 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-600 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มช่องทาง
              </button>
            </div>

            {form.social_links.length === 0 ? (
              <p className="py-2 text-xs text-ink/55">ยังไม่มีลิงก์โซเชียล กดเพิ่มช่องทางได้เลย</p>
            ) : (
              form.social_links.map((link, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <select
                    value={link.platform}
                    onChange={(e) => {
                      const preset = PLATFORM_PRESETS.find((p) => p.value === e.target.value);
                      const next = [...form.social_links];
                      next[idx] = {
                        ...link,
                        platform: e.target.value,
                        label: preset?.label || link.label,
                      };
                      setForm({ ...form, social_links: next });
                    }}
                    className="h-9 rounded-xl border border-mint-200 bg-white px-2 text-xs sm:col-span-3"
                  >
                    {PLATFORM_PRESETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={link.label}
                    onChange={(e) => {
                      const next = [...form.social_links];
                      next[idx] = { ...link, label: e.target.value };
                      setForm({ ...form, social_links: next });
                    }}
                    placeholder="ชื่อปุ่ม"
                    className="h-9 rounded-xl border border-mint-200 bg-white px-2.5 text-xs sm:col-span-2"
                  />
                  <input
                    value={link.handle}
                    onChange={(e) => {
                      const next = [...form.social_links];
                      next[idx] = { ...link, handle: e.target.value };
                      setForm({ ...form, social_links: next });
                    }}
                    placeholder="@ชื่อบัญชี"
                    className="h-9 rounded-xl border border-mint-200 bg-white px-2.5 text-xs sm:col-span-2"
                  />
                  <input
                    required
                    type="url"
                    value={link.url}
                    onChange={(e) => {
                      const next = [...form.social_links];
                      next[idx] = { ...link, url: e.target.value };
                      setForm({ ...form, social_links: next });
                    }}
                    placeholder="https://..."
                    className="h-9 rounded-xl border border-mint-200 bg-white px-2.5 text-xs sm:col-span-4"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        social_links: form.social_links.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="ลบลิงก์นี้"
                    className="flex h-9 items-center justify-center rounded-xl text-rose-700 hover:bg-blush/60 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" loading={saving}>
              {form.id ? 'บันทึกการแก้ไข' : 'สร้างโปรไฟล์ใหม่'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="ยืนยันการลบข้อมูล"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-ink/80">
          ต้องการลบโปรไฟล์ <strong className="text-ink">&quot;{deleteTarget?.name}&quot;</strong>{' '}
          และลิงก์โซเชียลทั้งหมดของรายการนี้ใช่หรือไม่?
        </p>
        <div className="mt-6 flex justify-end gap-2">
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
