'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { SplashIntro } from '@/components/ui/SplashIntro';
import { AmbientNightMagic } from '@/components/svg/AmbientNightMagic';
import type { ContactSettings, SiteContentSettings } from '@/types/database';

export function StoreShell({
  children,
  contact,
  site,
}: {
  children: React.ReactNode;
  contact: ContactSettings;
  site: SiteContentSettings;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="washi-surface relative isolate flex min-h-screen flex-col">
      <SplashIntro site={site} />
      <AmbientNightMagic />
      <Navbar site={site} />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer contact={contact} site={site} />
      <CartDrawer />
    </div>
  );
}
