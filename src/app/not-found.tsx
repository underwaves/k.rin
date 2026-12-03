import Link from 'next/link';
import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <DreamcatcherSvg className="mb-4 h-36 w-28 opacity-90" tone="emerald" />
      <p className="font-jp text-sm tracking-[0.3em] text-emerald-800/70">迷いの森 • 404</p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-ink">
        ไม่พบหน้าที่คุณกำลังตามหา
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink/75">
        ดูเหมือนเส้นทางความฝันนี้จะเลือนหายไปในผืนป่าแล้ว ลองกลับไปยังหน้าแรกหรือสำรวจสินค้าทั้งหมดดูนะ
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-medium text-white shadow-emerald-soft transition hover:bg-emerald-500"
        >
          กลับสู่หน้าแรก
        </Link>
        <Link
          href="/shop"
          className="rounded-2xl border border-mint-300 bg-white px-6 py-3 text-sm font-medium text-ink transition hover:bg-mint-100"
        >
          เลือกชมสินค้าทั้งหมด
        </Link>
      </div>
    </div>
  );
}
