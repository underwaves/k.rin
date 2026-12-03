import type { Metadata, Viewport } from 'next';
import { Noto_Serif_Thai, IBM_Plex_Sans_Thai, Zen_Old_Mincho } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { StoreShell } from '@/components/layout/StoreShell';
import { getAllSettings } from '@/lib/store-service';

const notoSerifThai = Noto_Serif_Thai({
  subsets: ['thai', 'latin'],
  weight: ['600', '700'],
  variable: '--font-noto-serif-thai',
  display: 'swap',
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-ibm-plex-sans-thai',
  display: 'swap',
});

const zenOldMincho = Zen_Old_Mincho({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-zen-old-mincho',
  display: 'swap',
});

const torsilpBrand = localFont({
  src: [
    { path: './fonts/TorsilpBurapamipaeligth.ttf', weight: '300', style: 'normal' },
    { path: './fonts/TorsilpBurapamipae.ttf', weight: '400', style: 'normal' },
    { path: './fonts/TorsilpBurapamipae.ttf', weight: '600', style: 'normal' },
    { path: './fonts/TorsilpBurapamipae.ttf', weight: '700', style: 'normal' },
  ],
  variable: '--font-brand',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSettings();
  const shopName = settings.site_content.shop_name || 'Suichou';
  const mascotUrl = settings.site_content.mascot_image_url || '/images/mascot.jpg';
  const slogan =
    settings.site_content.hero_slogan ||
    'ถักทอฝันละมุนจากป่ายามค่ำคืน สู่งานศิลปะและของสะสมที่คุณสัมผัสได้ พรีออเดอร์ แจก และพร้อมส่ง';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${shopName} — ร้านขายสินค้าของนักวาด พรีออเดอร์ แจก และพร้อมส่ง`,
      template: `%s | ${shopName}`,
    },
    icons: {
      icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
      shortcut: '/favicon.svg',
      apple: '/favicon.svg',
    },
    description: `${shopName} สตูดิโอและร้านค้าอย่างเป็นทางการของนักวาด ${slogan}`,
    keywords: [
      shopName,
      'ร้านนักวาด',
      'พรีออเดอร์สินค้าอนิเมะ',
      'Standee',
      'พวงกุญแจอะคริลิก',
      'Wallpaper แจกฟรี',
      'Dreamcatcher',
    ],
    openGraph: {
      type: 'website',
      locale: 'th_TH',
      url: siteUrl,
      siteName: `${shopName} (${settings.site_content.brand_subtitle || 'Dreamcatcher Atelier'})`,
      title: `${shopName} — ร้านขายสินค้าของนักวาด พรีออเดอร์ แจก และพร้อมส่ง`,
      description: slogan,
      images: [
        {
          url: mascotUrl,
          width: 900,
          height: 1200,
          alt: `มาสคอตร้าน ${shopName}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${shopName} — ร้านขายสินค้าของนักวาด`,
      description: slogan,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#0B2E26',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getAllSettings();

  return (
    <html
      lang="th"
      className={`${notoSerifThai.variable} ${ibmPlexSansThai.variable} ${zenOldMincho.variable} ${torsilpBrand.variable}`}
    >
      <body className="font-sans text-ink antialiased">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <ToastProvider>
                <StoreShell contact={settings.contact} site={settings.site_content}>
                  {children}
                </StoreShell>
              </ToastProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
