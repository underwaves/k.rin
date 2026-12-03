import type { OrderStatus, ZoneType } from '@/types/database';

export function formatPrice(price: number, zone?: ZoneType): string {
  if (zone === 'giveaway' || price === 0) {
    return 'ฟรี';
  }
  return `฿${new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price)}`;
}

export function formatThaiDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatThaiDateTime(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const ZONE_META: Record<
  ZoneType,
  { label: string; jp: string; badgeClass: string; description: string }
> = {
  preorder: {
    label: 'พรีออเดอร์',
    jp: '予約',
    badgeClass:
      'bg-emerald-500/15 text-emerald-800 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40',
    description: 'สั่งจองผลิตพิเศษตามรอบ',
  },
  giveaway: {
    label: 'แจกฟรี',
    jp: '贈呈',
    badgeClass:
      'bg-blush/80 text-forest-900 border-blush dark:bg-rose-400/20 dark:text-rose-100 dark:border-rose-300/45',
    description: 'ของขวัญแทนคำขอบคุณ',
  },
  sale: {
    label: 'พร้อมส่ง',
    jp: '販売',
    badgeClass:
      'bg-forest-900 text-mint-50 border-forest-900 dark:bg-emerald-600/35 dark:text-mint-50 dark:border-emerald-400/45',
    description: 'พร้อมจัดส่งทันที',
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; step: number; badgeClass: string; description: string }
> = {
  pending_payment: {
    label: 'รอชำระเงิน',
    step: 0,
    badgeClass:
      'bg-gold-glow/60 text-forest-900 border-gold-glow dark:bg-amber-400/20 dark:text-gold-glow dark:border-gold-glow/45',
    description: 'กรุณาโอนเงินและแนบสลิปเพื่อยืนยันออเดอร์',
  },
  verifying_slip: {
    label: 'ตรวจสลิป',
    step: 1,
    badgeClass:
      'bg-mint-200/70 text-emerald-800 border-mint-300 dark:bg-teal-500/25 dark:text-mint-100 dark:border-mint-300/40',
    description: 'ร้านกำลังตรวจสอบหลักฐานการโอนเงิน',
  },
  preparing: {
    label: 'กำลังเตรียมสินค้า',
    step: 2,
    badgeClass:
      'bg-emerald-500/20 text-emerald-800 border-emerald-500/40 dark:bg-emerald-500/25 dark:text-emerald-200 dark:border-emerald-400/45',
    description: 'กำลังแพ็กและเตรียมจัดส่งด้วยความประณีต',
  },
  shipped: {
    label: 'จัดส่งแล้ว',
    step: 3,
    badgeClass:
      'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-forest-950 dark:border-emerald-400',
    description: 'พัสดุเดินทางแล้ว สามารถนำเลขพัสดุไปติดตามได้',
  },
  completed: {
    label: 'เสร็จสิ้น',
    step: 4,
    badgeClass:
      'bg-forest-900 text-mint-50 border-forest-900 dark:bg-emerald-700/50 dark:text-mint-50 dark:border-emerald-400/40',
    description: 'คำสั่งซื้อเสร็จสมบูรณ์ ขอบคุณที่ร่วมเดินทางในฝัน',
  },
  cancelled: {
    label: 'ยกเลิก',
    step: -1,
    badgeClass:
      'bg-blush text-red-900 border-red-200 dark:bg-rose-500/25 dark:text-rose-200 dark:border-rose-400/45',
    description: 'คำสั่งซื้อนี้ถูกยกเลิกแล้ว',
  },
};

export const ORDER_TIMELINE_STEPS: OrderStatus[] = [
  'pending_payment',
  'verifying_slip',
  'preparing',
  'shipped',
  'completed',
];

export const BLUR_DATA_URL =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRERGNUVBIi8+PC9zdmc+';
