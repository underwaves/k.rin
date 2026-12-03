'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  FileText,
  Users,
  Palette,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

const ADMIN_LINKS = [
  { href: '/admin', label: 'แดชบอร์ดภาพรวม', icon: LayoutDashboard },
  { href: '/admin/products', label: 'จัดการสินค้า', icon: Package },
  { href: '/admin/types', label: 'ประเภทสินค้า', icon: Tags },
  { href: '/admin/orders', label: 'จัดการออเดอร์', icon: ShoppingCart },
  { href: '/admin/artists', label: 'นักวาด & เจ้าของร้าน', icon: Palette },
  { href: '/admin/content', label: 'เนื้อหาเว็บ & บัญชีโอน', icon: FileText },
  { href: '/admin/users', label: 'จัดการผู้ใช้', icon: Users },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mint-50 text-sm text-ink/70">
        กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
      </div>
    );
  }

  // Admin Access Guard
  if (!user || user.role !== 'admin') {
    return (
      <div className="washi-surface flex min-h-screen items-center justify-center px-4 py-16">
        <div className="shoji-frame glass-card max-w-md rounded-4xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-gold-glow">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink">พื้นที่สำหรับผู้ดูแลร้าน</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/75">
            กรุณาเข้าสู่ระบบด้วยบัญชีที่มีสิทธิ์แอดมินเพื่อจัดการสินค้า ออเดอร์ และเนื้อหาของร้าน Suichou
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link href="/login?redirect=/admin">
              <Button size="lg" variant="dark" className="w-full">
                เข้าสู่ระบบด้วยบัญชีแอดมิน
              </Button>
            </Link>
            <Link href="/" className="mt-1 text-xs font-medium text-emerald-800 hover:underline">
              กลับสู่หน้าร้าน Suichou
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const NavContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-mint-300/15 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-mint-300/20 bg-forest-950">
          <DreamcatcherSvg className="h-8 w-6" tone="light" />
        </div>
        <div>
          <p className="font-brand text-xl font-normal tracking-wide text-mint-50 leading-none">Suichou</p>
          <p className="font-jp text-[10px] tracking-[0.22em] text-gold-glow">ADMIN STUDIO</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3.5" aria-label="เมนูหลังบ้าน">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-emerald-soft'
                  : 'text-mint-200/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-mint-300/15 p-4">
        <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5 text-xs">
          <p className="truncate font-semibold text-mint-50">{user.full_name || 'ผู้ดูแลร้าน'}</p>
          <p className="truncate text-mint-200/70">{user.email}</p>
        </div>
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-2xl border border-mint-300/25 py-2 text-xs font-medium text-mint-100 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          กลับสู่หน้าร้าน
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-mint-50">
      {/* Desktop Deep Forest Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-gradient-to-b from-forest-950 via-forest-900 to-forest-950 text-mint-50 lg:block">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-forest-950/60 backdrop-blur-sm"
          />
          <aside className="fixed inset-y-0 left-0 w-64 bg-forest-950 text-mint-50 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="ปิดเมนู"
              className="absolute right-3 top-4 rounded-full p-2 text-mint-200 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-mint-200 bg-white/85 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="เปิดเมนูหลังบ้าน"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-mint-200 text-ink"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-base font-bold text-ink">
            หลังบ้าน <span className="font-brand text-xl font-normal tracking-wide">Suichou</span>
          </span>
          <Link href="/" className="text-xs font-medium text-emerald-800">
            หน้าร้าน
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
