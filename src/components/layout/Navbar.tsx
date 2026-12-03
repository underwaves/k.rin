'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Sparkles,
  MoonStar,
  Sun,
} from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/components/ui/ToastProvider';
import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';
import { HankoStamp } from '@/components/svg/HankoStamp';
import { cn } from '@/lib/cn';
import type { SiteContentSettings } from '@/types/database';

const NAV_LINKS = [
  { href: '/', label: 'หน้าแรก' },
  { href: '/shop', label: 'สินค้า' },
  { href: '/track', label: 'ติดตามพัสดุ' },
  { href: '/artists', label: 'ติดตามนักวาด' },
  { href: '/contact', label: 'ติดต่อ' },
];

export function Navbar({ site }: { site?: SiteContentSettings }) {
  const shopName = site?.shop_name || 'Suichou';
  const shopNameJp = site?.shop_name_jp || '夢の精霊';
  const brandSubtitle = site?.brand_subtitle || 'DREAMCATCHER ATELIER';
  const pathname = usePathname();
  const { totalCount, setDrawerOpen } = useCart();
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/shop') {
      return pathname === '/shop' || Boolean(pathname?.startsWith('/products'));
    }
    return Boolean(pathname?.startsWith(href));
  };

  const handleToggleTheme = () => {
    const next = toggleTheme();
    if (next === 'dark') {
      showToast('เข้าสู่โหมดป่ายามค่ำคืน — หิ่งห้อยและผีเสื้อเริ่มเรืองแสงแล้ว', 'info');
    } else {
      showToast('กลับสู่โหมดแสงเช้าโทนมิ้นแล้ว');
    }
  };

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 border-b transition-colors duration-300 md:backdrop-blur-xl',
          isDark
            ? 'border-emerald-500/25 bg-[#071D18]/95 text-mint-50 md:bg-[#071D18]/90'
            : 'border-mint-200/80 bg-[#F2FBF7]/95 text-ink md:bg-[#F2FBF7]/90'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-2xl py-1 focus-visible:outline-none"
          >
            <div
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-900 text-mint-100 shadow-emerald-soft transition duration-300 group-hover:scale-105 group-hover:bg-emerald-800',
                isDark && 'border border-gold-glow/35'
              )}
            >
              <DreamcatcherSvg className="h-8 w-6" tone="light" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-brand text-2xl font-normal tracking-wide text-ink sm:text-[26px] leading-none">
                  {shopName}
                </span>
                <span className="hidden font-jp text-[11px] text-emerald-800/75 sm:inline">
                  {shopNameJp}
                </span>
              </div>
              <span className="hidden text-[10px] tracking-widest text-emerald-800/70 sm:block">
                {brandSubtitle}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="เมนูหลัก" className="hidden items-center gap-1.5 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium transition-all duration-200',
                    active
                      ? isDark
                        ? 'border border-gold-glow/40 bg-emerald-600/30 text-gold-glow shadow-[0_0_16px_-4px_rgba(243,230,179,0.45)]'
                        : 'bg-emerald-600 text-white shadow-emerald-soft'
                      : isDark
                        ? 'text-mint-100/85 hover:bg-white/10 hover:text-white'
                        : 'text-ink/85 hover:bg-mint-100 hover:text-emerald-800'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="hidden items-center gap-1.5 rounded-full border border-emerald-500/35 bg-forest-900 px-3 py-1.5 text-xs font-medium text-gold-glow transition hover:bg-emerald-800 sm:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>หลังบ้าน</span>
              </Link>
            )}

            {/* Dark / Light Mode Toggle Button */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืดเรืองแสง'}
              title={
                isDark
                  ? 'สลับเป็นโหมดสว่าง'
                  : 'เปิดโหมดมืด (หิ่งห้อย & ผีเสื้อเรืองแสง)'
              }
              className={cn(
                'relative flex h-10 items-center gap-1.5 rounded-2xl border px-3 text-xs font-medium transition-all duration-300',
                isDark
                  ? 'border-gold-glow/45 bg-forest-900 text-gold-glow shadow-[0_0_18px_-4px_rgba(243,230,179,0.65)] hover:bg-emerald-800/60'
                  : 'border-mint-200 bg-white/85 text-ink hover:border-emerald-500 hover:bg-mint-100'
              )}
            >
              <motion.span
                key={isDark ? 'dark' : 'light'}
                initial={{ rotate: -35, scale: 0.7, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="flex items-center"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-gold-glow" strokeWidth={1.8} />
                ) : (
                  <MoonStar className="h-4 w-4 text-emerald-700" strokeWidth={1.8} />
                )}
              </motion.span>
              <span className="hidden md:inline">
                {isDark ? 'โหมดกลางคืน' : 'โหมดมืด'}
              </span>
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`เปิดตะกร้าสินค้า (${totalCount} ชิ้น)`}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-2xl border transition',
                isDark
                  ? 'border-emerald-500/30 bg-forest-900/90 text-mint-50 hover:border-gold-glow/60 hover:bg-emerald-800/50'
                  : 'border-mint-200 bg-white/85 text-ink hover:border-emerald-500 hover:bg-mint-100'
              )}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {totalCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[11px] font-semibold text-white shadow-sm">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </button>

            {/* Auth / Account Button */}
            {user ? (
              <Link
                href="/account"
                className={cn(
                  'hidden items-center gap-2 rounded-2xl border px-3.5 py-2 text-sm font-medium transition sm:inline-flex',
                  isDark
                    ? 'border-emerald-500/30 bg-forest-900/90 text-mint-50 hover:border-gold-glow/60'
                    : 'border-mint-200 bg-white/85 text-ink hover:border-emerald-500 hover:bg-mint-100'
                )}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
                  {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">
                  {user.full_name || 'บัญชีของฉัน'}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-emerald-soft transition hover:bg-emerald-500 sm:inline-flex"
              >
                <User className="h-4 w-4" strokeWidth={1.75} />
                <span>เข้าสู่ระบบ</span>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="เปิดเมนูนำทาง"
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-2xl border transition lg:hidden',
                isDark
                  ? 'border-emerald-500/30 bg-forest-900/90 text-mint-50 hover:bg-emerald-800/50'
                  : 'border-mint-200 bg-white/85 text-ink hover:bg-mint-100'
              )}
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Shoji Screen Sliding Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[75] lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-forest-950/65 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className={cn(
                'fixed inset-y-0 right-0 flex w-[84%] max-w-xs flex-col border-l-4 border-emerald-800/30 shadow-2xl',
                isDark ? 'bg-[#071D18]' : 'bg-mint-50'
              )}
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(47,181,132,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(47,181,132,0.08) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            >
              {/* Shoji Header */}
              <div className="flex items-center justify-between border-b border-mint-200 bg-forest-900 px-5 py-4 text-mint-50">
                <div className="flex items-center gap-2.5">
                  <HankoStamp char="夢" tone="blush" size="sm" />
                  <div>
                    <p className="font-brand text-xl font-normal tracking-wide leading-none">{shopName}</p>
                    <p className="font-jp text-[10px] tracking-widest text-mint-200">
                      ฉากชิโจนำทาง
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="ปิดเมนู"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-mint-300/30 text-mint-100 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Links */}
              <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
                {/* Theme Toggle Card inside Mobile Shoji Drawer */}
                <button
                  type="button"
                  onClick={handleToggleTheme}
                  className="mb-2 flex w-full items-center justify-between rounded-2xl border border-gold-glow/40 bg-forest-900 px-4 py-3 text-left text-xs font-medium text-mint-50 shadow-sm"
                >
                  <span className="flex items-center gap-2">
                    {isDark ? (
                      <Sun className="h-4 w-4 text-gold-glow" />
                    ) : (
                      <MoonStar className="h-4 w-4 text-gold-glow" />
                    )}
                    <span>
                      {isDark ? 'สลับเป็นโหมดสว่าง' : 'เปิดโหมดมืด (หิ่งห้อยเรืองแสง)'}
                    </span>
                  </span>
                  <Sparkles className="h-3.5 w-3.5 text-gold-glow" />
                </button>

                {NAV_LINKS.map((link) => {
                  const active = isLinkActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm transition',
                        active
                          ? isDark
                            ? 'border-gold-glow/50 bg-emerald-600/35 text-gold-glow'
                            : 'border-emerald-600 bg-emerald-600 text-white'
                          : isDark
                            ? 'border-emerald-500/25 bg-forest-900/85 text-mint-50 hover:border-gold-glow/60'
                            : 'border-mint-200/70 bg-white/85 text-ink hover:border-emerald-500 hover:bg-mint-100'
                      )}
                    >
                      <span>{link.label}</span>
                      <Sparkles
                        className={cn(
                          'h-3.5 w-3.5',
                          active ? 'text-gold-glow' : 'text-emerald-500'
                        )}
                      />
                    </Link>
                  );
                })}

                {user?.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-2xl bg-forest-900 px-4 py-3 text-sm font-medium text-gold-glow"
                  >
                    <span>หลังบ้านแอดมิน</span>
                    <ShieldCheck className="h-4 w-4" />
                  </Link>
                )}
              </nav>

              {/* Auth Footer inside Shoji Drawer */}
              <div
                className={cn(
                  'border-t p-4',
                  isDark
                    ? 'border-emerald-500/25 bg-forest-900/95'
                    : 'border-mint-200 bg-white/90'
                )}
              >
                {user ? (
                  <div className="space-y-2">
                    <Link
                      href="/account"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-2xl border border-mint-200 bg-mint-50 p-3"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-semibold text-white">
                        {(user.full_name || user.email).charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {user.full_name || 'บัญชีลูกค้า'}
                        </p>
                        <p className="truncate text-xs text-emerald-800/75">{user.email}</p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setMobileOpen(false);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-mint-200 py-2.5 text-xs font-medium text-ink/80 hover:bg-mint-100"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      ออกจากระบบ
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center rounded-2xl bg-emerald-600 py-2.5 text-sm font-medium text-white"
                    >
                      เข้าสู่ระบบ
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center rounded-2xl border border-mint-300 bg-white py-2.5 text-sm font-medium text-ink"
                    >
                      สมัครสมาชิก
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
