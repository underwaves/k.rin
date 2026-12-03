'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Search, ZoomIn, Truck } from 'lucide-react';
import type { Order, OrderStatus } from '@/types/database';
import {
  formatPrice,
  formatThaiDateTime,
  ORDER_STATUS_META,
} from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';

const ALL_STATUSES: OrderStatus[] = [
  'pending_payment',
  'verifying_slip',
  'preparing',
  'shipped',
  'completed',
  'cancelled',
];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [selected, setSelected] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('verifying_slip');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingCarrier, setShippingCarrier] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [slipLightbox, setSlipLightbox] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/orders');
    const data = await res.json();
    setOrders(data.orders || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrder = (order: Order) => {
    setSelected(order);
    setNextStatus(order.status);
    setTrackingNumber(order.tracking_number || '');
    setShippingCarrier(order.shipping_carrier || 'Flash Express');
    setAdminNote(order.admin_note || '');
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selected.id,
        status: nextStatus,
        tracking_number: trackingNumber.trim() || null,
        shipping_carrier: shippingCarrier.trim() || null,
        admin_note: adminNote.trim() || null,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      showToast('อัปเดตออเดอร์ไม่สำเร็จ', 'error');
      return;
    }
    showToast(`อัปเดตออเดอร์ #${selected.order_number} เรียบร้อยแล้ว`);
    setSelected(null);
    loadOrders();
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${o.order_number} ${o.customer_name} ${o.customer_phone} ${o.tracking_number || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">จัดการออเดอร์</h1>
        <p className="text-sm text-ink/70">
          ตรวจสอบสลิปการโอนเงิน ที่อยู่จัดส่ง เปลี่ยนสถานะ และบันทึกเลขพัสดุ
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card flex flex-wrap items-center gap-3 rounded-3xl p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/60" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาเลขออเดอร์ ชื่อลูกค้า เบอร์โทร หรือเลขพัสดุ..."
            className="h-10 w-full rounded-2xl border border-mint-200 bg-white pl-10 pr-4 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-2xl border border-mint-200 bg-white px-3.5 text-sm"
        >
          <option value="all">ทุกสถานะ</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden rounded-3xl p-5">
        {loading ? (
          <p className="py-10 text-center text-sm text-ink/65">กำลังโหลดรายการออเดอร์...</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink/65">ไม่พบออเดอร์ที่ตรงกับเงื่อนไข</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-mint-200 text-xs text-emerald-800/80">
                  <th className="pb-3 font-semibold">เลขออเดอร์</th>
                  <th className="pb-3 font-semibold">ลูกค้า</th>
                  <th className="pb-3 font-semibold">รายการ</th>
                  <th className="pb-3 font-semibold">ยอดสุทธิ</th>
                  <th className="pb-3 font-semibold">สถานะ</th>
                  <th className="pb-3 font-semibold">เลขพัสดุ</th>
                  <th className="pb-3 text-right font-semibold">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mint-200/60">
                {filtered.map((order) => {
                  const st = ORDER_STATUS_META[order.status];
                  return (
                    <tr key={order.id} className="hover:bg-mint-100/30">
                      <td className="py-3">
                        <p className="font-mono text-xs font-bold text-ink">{order.order_number}</p>
                        <p className="text-[11px] text-ink/60">
                          {formatThaiDateTime(order.created_at)}
                        </p>
                      </td>
                      <td className="py-3">
                        <p className="font-medium text-ink">{order.customer_name}</p>
                        <p className="text-xs text-ink/60">{order.customer_phone}</p>
                      </td>
                      <td className="py-3 text-xs text-ink/80">
                        {order.items.length} รายการ
                      </td>
                      <td className="py-3 font-serif font-bold text-emerald-800">
                        {formatPrice(order.total_amount)}
                      </td>
                      <td className="py-3">
                        <Badge className={st.badgeClass}>{st.label}</Badge>
                      </td>
                      <td className="py-3 font-mono text-xs text-ink/75">
                        {order.tracking_number || '-'}
                      </td>
                      <td className="py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => openOrder(order)}>
                          <Eye className="h-3.5 w-3.5" />
                          ดูรายละเอียด / สลิป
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

      {/* Order Detail & Slip Inspection Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `รายละเอียดออเดอร์ #${selected.order_number}` : ''}
        maxWidthClass="max-w-3xl"
      >
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Address */}
              <div className="rounded-2xl border border-mint-200 bg-white p-4 text-sm">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  ข้อมูลผู้รับและที่อยู่จัดส่ง
                </p>
                <p className="font-semibold text-ink">{selected.shipping_address.full_name}</p>
                {selected.shipping_address.phone && (
                  <p className="text-xs text-emerald-800">{selected.shipping_address.phone}</p>
                )}
                {selected.items.length > 0 && selected.items.every((it) => it.is_digital) ? (
                  <p className="mt-2 rounded-xl bg-mint-100/70 px-3 py-2 text-xs font-medium text-emerald-800">
                    สินค้าดิจิทัลทั้งหมด (ดาวน์โหลดผ่านเว็บไซต์ ไม่ต้องจัดส่งพัสดุ)
                  </p>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-ink/80">
                    {selected.shipping_address.address_line}{' '}
                    {selected.shipping_address.subdistrict &&
                      `ต.${selected.shipping_address.subdistrict} `}
                    {selected.shipping_address.district &&
                      `อ.${selected.shipping_address.district} `}
                    {selected.shipping_address.province &&
                      `จ.${selected.shipping_address.province} `}
                    {selected.shipping_address.postal_code}
                  </p>
                )}
                {selected.note && (
                  <p className="mt-2 rounded-xl bg-mint-50 p-2 text-xs text-ink/75">
                    หมายเหตุลูกค้า: {selected.note}
                  </p>
                )}
              </div>

              {/* Payment Slip Preview */}
              <div className="rounded-2xl border border-mint-200 bg-white p-4 text-sm">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  หลักฐานการโอนเงิน (สลิป)
                </p>
                {selected.slips && selected.slips.length > 0 ? (
                  <div className="space-y-2">
                    {selected.slips.map((slip) => {
                      const src = slip.preview_url || slip.storage_path;
                      return (
                        <button
                          key={slip.id}
                          type="button"
                          onClick={() => setSlipLightbox(src)}
                          className="group relative block h-40 w-full overflow-hidden rounded-xl border border-mint-200 bg-mint-50"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt="สลิปโอนเงิน"
                            className="h-full w-full object-contain"
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-forest-950/80 px-2.5 py-1 text-[11px] text-white">
                            <ZoomIn className="h-3 w-3" />
                            คลิกขยายดูสลิป
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-8 text-center text-xs text-ink/55">
                    ยังไม่มีไฟล์สลิปแนบมากับออเดอร์นี้
                  </p>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="rounded-2xl border border-mint-200 bg-white p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                รายการสินค้า
              </p>
              <ul className="divide-y divide-mint-100 text-sm">
                {selected.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-2">
                    <span>
                      {item.product_title}{' '}
                      {item.variant_label && (
                        <span className="text-xs text-ink/60">({item.variant_label})</span>
                      )}{' '}
                      × {item.quantity}
                    </span>
                    <span className="font-semibold text-emerald-800">
                      {formatPrice(item.unit_price * item.quantity, item.zone)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-mint-200 pt-2 text-sm font-bold text-ink">
                <span>รวมสุทธิ (รวมค่าส่ง {formatPrice(selected.shipping_fee)})</span>
                <span className="text-emerald-700">{formatPrice(selected.total_amount)}</span>
              </div>
            </div>

            {/* Update Status & Tracking Form */}
            <form onSubmit={handleUpdateOrder} className="space-y-4 rounded-2xl bg-mint-100/55 p-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    เปลี่ยนสถานะออเดอร์
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    บริษัทขนส่ง
                  </label>
                  <input
                    value={shippingCarrier}
                    onChange={(e) => setShippingCarrier(e.target.value)}
                    placeholder="Flash / ไปรษณีย์ไทย EMS / J&T"
                    className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-800">
                    เลขพัสดุ (Tracking)
                  </label>
                  <div className="relative">
                    <Truck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-800/50" />
                    <input
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="TH0123456789"
                      className="h-10 w-full rounded-xl border border-mint-200 bg-white pl-9 pr-3 font-mono text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-emerald-800">
                  บันทึกภายในสำหรับแอดมิน
                </label>
                <input
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="บันทึกเพิ่มเติม..."
                  className="h-10 w-full rounded-xl border border-mint-200 bg-white px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  ปิด
                </Button>
                <Button type="submit" loading={saving}>
                  บันทึกสถานะออเดอร์
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      {/* Slip Zoom Lightbox */}
      <Modal
        open={Boolean(slipLightbox)}
        onClose={() => setSlipLightbox(null)}
        title="ขยายดูสลิปโอนเงิน"
        maxWidthClass="max-w-2xl"
      >
        {slipLightbox && (
          <div className="flex max-h-[75vh] justify-center overflow-auto rounded-2xl bg-forest-950 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slipLightbox}
              alt="สลิปโอนเงินขนาดใหญ่"
              className="max-h-[70vh] w-auto object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
