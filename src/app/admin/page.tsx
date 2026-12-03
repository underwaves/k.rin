import React from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Clock,
  Wallet,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import { getAllOrdersAdmin, getProducts } from '@/lib/store-service';
import { requireAdminApi } from '@/lib/admin-auth';
import { formatPrice, formatThaiDateTime, ORDER_STATUS_META } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { SalesChart } from '@/components/admin/SalesChart';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // ป้องกัน SSR Data Leak: ตรวจสิทธิ์แอดมินบน Server ก่อนดึงข้อมูลออเดอร์ทุกครั้ง
  const auth = await requireAdminApi();
  if (!auth.authorized) {
    return null;
  }

  const [orders, products] = await Promise.all([
    getAllOrdersAdmin(),
    getProducts({ includeInactive: true }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== 'cancelled');
  const newOrdersCount = orders.filter(
    (o) => o.status === 'pending_payment' || o.status === 'verifying_slip'
  ).length;
  const waitingSlipCount = orders.filter((o) => o.status === 'verifying_slip').length;
  const monthlySales = activeOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const lowStockProducts = products.filter((p) => !p.is_digital && p.stock <= 5);

  // Build 7-day sales chart data
  const chartData = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const dateKey = d.toISOString().slice(0, 10);
    const amount = activeOrders
      .filter((o) => o.created_at.slice(0, 10) === dateKey)
      .reduce((s, o) => s + Number(o.total_amount), 0);
    const label = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' }).format(d);
    return { label, amount };
  });

  const kpis = [
    {
      label: 'ออเดอร์ใหม่ / รอดำเนินการ',
      value: `${newOrdersCount} รายการ`,
      icon: ShoppingCart,
      accent: 'bg-emerald-600 text-white',
    },
    {
      label: 'รอตรวจสลิปโอนเงิน',
      value: `${waitingSlipCount} รายการ`,
      icon: Clock,
      accent: 'bg-gold-glow text-forest-950',
    },
    {
      label: 'ยอดขายรวมเดือนนี้',
      value: formatPrice(monthlySales),
      icon: Wallet,
      accent: 'bg-forest-900 text-gold-glow',
    },
    {
      label: 'สินค้าใกล้หมด (≤ 5 ชิ้น)',
      value: `${lowStockProducts.length} ชิ้น`,
      icon: AlertTriangle,
      accent: 'bg-blush text-rose-900',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="font-jp text-xs tracking-[0.25em] text-emerald-800/75">管理ダッシュボード</p>
        <h1 className="mt-0.5 font-serif text-2xl font-bold text-ink sm:text-3xl">
          ภาพรวมร้าน Suichou
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="glass-card rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
              </div>
              <p className="mt-4 text-xs text-ink/70">{kpi.label}</p>
              <p className="mt-1 font-serif text-2xl font-bold text-ink">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Chart & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SalesChart data={chartData} />
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-ink">สินค้าใกล้หมด</h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              จัดการสต็อก
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-ink/65">สต็อกสินค้าทุกรายการอยู่ในเกณฑ์ปกติ</p>
          ) : (
            <ul className="space-y-2.5">
              {lowStockProducts.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-mint-200 bg-white/80 px-3.5 py-2.5 text-sm"
                >
                  <span className="truncate font-medium text-ink">{p.title}</span>
                  <span className="shrink-0 rounded-full bg-blush px-2.5 py-0.5 text-xs font-bold text-rose-900">
                    เหลือ {p.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-card overflow-hidden rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-ink">ออเดอร์ล่าสุด</h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            ดูออเดอร์ทั้งหมด
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-mint-200 text-xs text-emerald-800/80">
                <th className="pb-3 font-semibold">เลขออเดอร์</th>
                <th className="pb-3 font-semibold">ลูกค้า</th>
                <th className="pb-3 font-semibold">วันที่สั่ง</th>
                <th className="pb-3 font-semibold">ยอดรวม</th>
                <th className="pb-3 font-semibold">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mint-200/60">
              {orders.slice(0, 6).map((order) => {
                const st = ORDER_STATUS_META[order.status];
                return (
                  <tr key={order.id} className="hover:bg-mint-100/35">
                    <td className="py-3 font-mono text-xs font-semibold text-ink">
                      {order.order_number}
                    </td>
                    <td className="py-3">
                      <p className="font-medium text-ink">{order.customer_name}</p>
                      <p className="text-xs text-ink/60">{order.customer_phone}</p>
                    </td>
                    <td className="py-3 text-xs text-ink/70">
                      {formatThaiDateTime(order.created_at)}
                    </td>
                    <td className="py-3 font-serif font-bold text-emerald-800">
                      {formatPrice(order.total_amount)}
                    </td>
                    <td className="py-3">
                      <Badge className={st.badgeClass}>{st.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
