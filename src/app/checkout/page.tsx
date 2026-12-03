import type { Metadata } from 'next';
import { getAllSettings } from '@/lib/store-service';
import { CheckoutClient } from '@/components/sections/CheckoutClient';
import { PageTransition } from '@/components/ui/PageTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ตะกร้าสินค้าและชำระเงิน',
  description: 'ดำเนินการสั่งซื้อ กรอกที่อยู่จัดส่ง และแจ้งโอนเงินพร้อมแนบสลิป ร้าน Suichou',
};

export default async function CheckoutPage() {
  const settings = await getAllSettings();
  const publicPaymentSettings = {
    bank_name: settings.payment.bank_name,
    account_number: settings.payment.account_number,
    account_name: settings.payment.account_name,
    qr_image_url: settings.payment.qr_image_url,
    shipping_fee: settings.payment.shipping_fee,
    free_shipping_threshold: settings.payment.free_shipping_threshold,
    payment_note: settings.payment.payment_note,
  };
  return (
    <PageTransition>
      <CheckoutClient paymentSettings={publicPaymentSettings} />
    </PageTransition>
  );
}
