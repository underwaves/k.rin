'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  KeyRound,
  MailCheck,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  User,
  Users,
} from 'lucide-react';
import type { AuditLog, Profile, UserRole } from '@/types/database';
import { formatPrice, formatThaiDate, formatThaiDateTime } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';

interface EnrichedProfile extends Profile {
  order_count?: number;
  total_spent?: number;
}

const ACTION_LABELS: Record<string, string> = {
  'system.init': 'เริ่มต้นระบบความปลอดภัย',
  'user.role_change': 'เปลี่ยนสิทธิ์ผู้ใช้',
  'user.suspend': 'ระงับบัญชีผู้ใช้',
  'user.unsuspend': 'ปลดระงับบัญชีผู้ใช้',
  'user.update': 'อัปเดตข้อมูลสมาชิก',
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<EnrichedProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended' | 'unverified'>('all');

  const [selected, setSelected] = useState<EnrichedProfile | null>(null);
  const [editRole, setEditRole] = useState<UserRole>('customer');
  const [editSuspended, setEditSuspended] = useState(false);
  const [editVerified, setEditVerified] = useState(true);
  const [editNote, setEditNote] = useState('');
  const [editNewPassword, setEditNewPassword] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data.users || []);
      setAuditLogs(data.auditLogs || []);
    } catch {
      showToast('โหลดรายชื่อสมาชิกไม่สำเร็จ', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openManage = (u: EnrichedProfile) => {
    setSelected(u);
    setEditRole(u.role);
    setEditSuspended(Boolean(u.is_suspended));
    setEditVerified(u.email_verified !== false);
    setEditNote(u.admin_note || '');
    setEditNewPassword('');
    setShowEditPassword(false);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowEditPassword(false);
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selected.id,
          role: editRole,
          is_suspended: editSuspended,
          email_verified: editVerified,
          admin_note: editNote,
          new_password: editNewPassword.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'บันทึกข้อมูลสมาชิกไม่สำเร็จ', 'error');
        return;
      }
      showToast(`อัปเดตข้อมูลของ ${selected.full_name || selected.email} เรียบร้อยแล้ว`);
      setSelected(null);
      loadUsers();
    } catch {
      showToast('เกิดข้อผิดพลาดในการบันทึก', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (statusFilter === 'suspended' && !u.is_suspended) return false;
    if (statusFilter === 'active' && u.is_suspended) return false;
    if (statusFilter === 'unverified' && u.email_verified !== false) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${u.email} ${u.full_name || ''} ${u.phone || ''} ${u.admin_note || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalMembers = users.length;
  const verifiedCount = users.filter((u) => u.email_verified !== false).length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const suspendedCount = users.filter((u) => u.is_suspended).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
          จัดการสมาชิก &amp; ความปลอดภัย
        </h1>
        <p className="text-sm text-ink/70">
          ตรวจสอบรายชื่อสมาชิก ยอดสั่งซื้อ กำหนดสิทธิ์แอดมิน ระงับบัญชี และดูบันทึกความปลอดภัย
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-3xl p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Users className="h-5 w-5" />
          </span>
          <p className="mt-3 text-xs text-ink/70">สมาชิกทั้งหมด</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-ink">{totalMembers} บัญชี</p>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-100 text-emerald-800">
            <MailCheck className="h-5 w-5" />
          </span>
          <p className="mt-3 text-xs text-ink/70">บัญชีใช้งานปกติ</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-ink">{verifiedCount} บัญชี</p>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-900 text-gold-glow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <p className="mt-3 text-xs text-ink/70">ผู้ดูแลระบบ (Admin)</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-ink">{adminCount} บัญชี</p>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush text-rose-900">
            <Ban className="h-5 w-5" />
          </span>
          <p className="mt-3 text-xs text-ink/70">บัญชีที่ถูกระงับ</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-ink">{suspendedCount} บัญชี</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card flex flex-wrap items-center gap-3 rounded-3xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/60" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อ อีเมล เบอร์โทร หรือบันทึกแอดมิน..."
            className="h-10 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
          className="h-10 rounded-2xl border border-mint-200 bg-white px-3.5 text-sm"
        >
          <option value="all">ทุกสิทธิ์</option>
          <option value="customer">ลูกค้า</option>
          <option value="admin">แอดมิน</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'active' | 'suspended' | 'unverified')
          }
          className="h-10 rounded-2xl border border-mint-200 bg-white px-3.5 text-sm"
        >
          <option value="all">ทุกสถานะ</option>
          <option value="active">ใช้งานปกติ</option>
          <option value="suspended">ถูกระงับ</option>
          <option value="unverified">ยังไม่ยืนยันอีเมล</option>
        </select>
      </div>

      {/* Members Table */}
      <div className="glass-card overflow-hidden rounded-3xl p-5">
        {loading ? (
          <p className="py-10 text-center text-sm text-ink/65">กำลังโหลดรายชื่อสมาชิก...</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink/65">ไม่พบสมาชิกที่ตรงกับตัวกรอง</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-mint-200 text-xs text-emerald-800/80">
                  <th className="pb-3 font-semibold">สมาชิก</th>
                  <th className="pb-3 font-semibold">สถานะยืนยัน</th>
                  <th className="pb-3 font-semibold">ออเดอร์ / ยอดซื้อ</th>
                  <th className="pb-3 font-semibold">สมัครเมื่อ</th>
                  <th className="pb-3 font-semibold">สิทธิ์ &amp; สถานะ</th>
                  <th className="pb-3 text-right font-semibold">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mint-200/60">
                {filtered.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-mint-100/30">
                      <td className="py-3">
                        <p className="font-semibold text-ink">
                          {u.full_name || 'ไม่ระบุชื่อ'} {isSelf && '(คุณ)'}
                        </p>
                        <p className="text-xs text-ink/70">{u.email}</p>
                        {u.phone && <p className="text-[11px] text-emerald-800">{u.phone}</p>}
                        {u.admin_note && (
                          <p className="mt-0.5 text-[11px] italic text-ink/60">
                            หมายเหตุ: {u.admin_note}
                          </p>
                        )}
                      </td>
                      <td className="py-3">
                        {u.email_verified !== false ? (
                          <Badge className="border-emerald-500/30 bg-mint-100 text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            ยืนยันแล้ว
                          </Badge>
                        ) : (
                          <Badge className="border-amber-300 bg-gold-glow/60 text-forest-950">
                            ยังไม่ยืนยัน
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 text-xs">
                        <p className="font-semibold text-ink">{u.order_count || 0} ออเดอร์</p>
                        <p className="text-emerald-800">{formatPrice(u.total_spent || 0)}</p>
                      </td>
                      <td className="py-3 text-xs text-ink/70">
                        <p>{formatThaiDate(u.created_at)}</p>
                        {u.last_sign_in_at && (
                          <p className="text-[11px] text-ink/50">
                            ล่าสุด: {formatThaiDate(u.last_sign_in_at)}
                          </p>
                        )}
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {u.role === 'admin' ? (
                            <Badge className="border-forest-900 bg-forest-900 text-gold-glow">
                              <ShieldCheck className="h-3 w-3" />
                              แอดมิน
                            </Badge>
                          ) : (
                            <Badge className="border-mint-200 bg-white text-ink">
                              <User className="h-3 w-3" />
                              ลูกค้า
                            </Badge>
                          )}
                          {u.is_suspended && (
                            <Badge className="border-rose-300 bg-blush text-rose-900">
                              <Ban className="h-3 w-3" />
                              ระงับใช้งาน
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => openManage(u)}>
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          จัดการบัญชี
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Security Audit Log */}
      <div className="glass-card rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2 text-emerald-800">
          <History className="h-5 w-5" />
          <h2 className="font-serif text-lg font-bold text-ink">
            บันทึกกิจกรรมความปลอดภัยล่าสุด (Audit Log)
          </h2>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-ink/60">ยังไม่มีบันทึกกิจกรรม</p>
        ) : (
          <ul className="divide-y divide-mint-200/60 text-xs">
            {auditLogs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-ink">
                    {ACTION_LABELS[log.action] || log.action}
                  </span>{' '}
                  <span className="text-ink/70">→ {log.target_id}</span>
                  <span className="ml-2 text-ink/55">(โดย {log.actor_email || 'ระบบ'})</span>
                </div>
                <span className="text-ink/55">{formatThaiDateTime(log.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Manage Member Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `จัดการบัญชี: ${selected.full_name || selected.email}` : ''}
        maxWidthClass="max-w-lg"
      >
        {selected && (
          <form onSubmit={handleSaveUser} className="space-y-4">
            <div className="rounded-2xl border border-mint-200 bg-white/85 p-4 text-xs space-y-1">
              <p>
                <strong>อีเมล:</strong> {selected.email}
              </p>
              <p>
                <strong>เบอร์โทร:</strong> {selected.phone || '-'}
              </p>
              <p>
                <strong>ยอดซื้อสะสม:</strong> {selected.order_count || 0} ออเดอร์ (
                {formatPrice(selected.total_spent || 0)})
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                สิทธิ์ผู้ใช้งาน (Role)
              </label>
              <select
                value={editRole}
                disabled={currentUser?.id === selected.id}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
                className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm disabled:opacity-55"
              >
                <option value="customer">ลูกค้า (Customer)</option>
                <option value="admin">ผู้ดูแลร้าน (Admin)</option>
              </select>
              {currentUser?.id === selected.id && (
                <p className="mt-1 text-[11px] text-ink/60">
                  เพื่อความปลอดภัย ไม่สามารถลดสิทธิ์หรือระงับบัญชีของตัวเองได้
                </p>
              )}
            </div>

            <div className="space-y-2.5 rounded-2xl border border-mint-200 bg-white/80 p-4 text-xs">
              <label className="flex items-center gap-2.5 font-medium text-ink">
                <input
                  type="checkbox"
                  checked={editVerified}
                  onChange={(e) => setEditVerified(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>ยืนยันอีเมลแล้ว (Email Verified)</span>
              </label>

              <label className="flex items-center gap-2.5 font-medium text-rose-800">
                <input
                  type="checkbox"
                  disabled={currentUser?.id === selected.id}
                  checked={editSuspended}
                  onChange={(e) => setEditSuspended(e.target.checked)}
                  className="h-4 w-4 accent-rose-600"
                />
                <span className="inline-flex items-center gap-1">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  ระงับการใช้งานบัญชีนี้ชั่วคราว (ห้ามเข้าสู่ระบบและห้ามสั่งซื้อ)
                </span>
              </label>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <KeyRound className="h-3.5 w-3.5" />
                ตั้งรหัสผ่านใหม่ (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)
              </label>
              <div className="relative">
                <input
                  type={showEditPassword ? 'text' : 'password'}
                  minLength={8}
                  value={editNewPassword}
                  onChange={(e) => setEditNewPassword(e.target.value)}
                  placeholder="อย่างน้อย 8 ตัวอักษร..."
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white pl-3 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowEditPassword((prev) => !prev)}
                  aria-label={showEditPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-800/60 transition hover:bg-mint-100/70 hover:text-emerald-700 dark:text-mint-200/70 dark:hover:text-mint-50"
                >
                  {showEditPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-800">
                บันทึกสำหรับแอดมิน (เห็นเฉพาะทีมงาน)
              </label>
              <textarea
                rows={2}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="เช่น ลูกค้า VIP / เหตุผลการระงับบัญชี..."
                className="w-full rounded-xl border border-mint-200 bg-white p-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                ยกเลิก
              </Button>
              <Button type="submit" loading={saving}>
                บันทึกการเปลี่ยนแปลง
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
