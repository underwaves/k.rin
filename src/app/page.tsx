import React from 'react';
import {
  getAllSettings,
  getCategories,
  getProducts,
  getProductTypes,
} from '@/lib/store-service';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { ZonesSection } from '@/components/sections/ZonesSection';
import { ProductTypesSection } from '@/components/sections/ProductTypesSection';
import { FeaturedCarousel } from '@/components/sections/FeaturedCarousel';
import { OrderStepsSection } from '@/components/sections/OrderStepsSection';
import { SeigaihaDivider } from '@/components/svg/SeigaihaDivider';
import type { ZoneType } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, categories, productTypes, products] = await Promise.all([
    getAllSettings(),
    getCategories(),
    getProductTypes(),
    getProducts(),
  ]);

  const countsByZone: Record<ZoneType, number> = {
    preorder: products.filter((p) => p.zone === 'preorder').length,
    giveaway: products.filter((p) => p.zone === 'giveaway').length,
    sale: products.filter((p) => p.zone === 'sale').length,
  };

  const countsByTypeId: Record<string, number> = {};
  for (const t of productTypes) {
    countsByTypeId[t.id] = products.filter((p) => p.product_type_id === t.id).length;
  }

  const featuredProducts = products.filter((p) => p.is_featured);
  const carouselProducts = featuredProducts.length >= 4 ? featuredProducts : products.slice(0, 8);

  return (
    <>
      <HeroSection content={settings.site_content} />
      <AboutSection content={settings.site_content} />
      <SeigaihaDivider variant="vine" />
      <ZonesSection categories={categories} countsByZone={countsByZone} />
      <ProductTypesSection types={productTypes} countsByTypeId={countsByTypeId} />
      <SeigaihaDivider variant="wave" className="my-4 opacity-75" />
      <FeaturedCarousel products={carouselProducts} />
      <SeigaihaDivider variant="vine" />
      <div className="pb-10">
        <OrderStepsSection content={settings.site_content} />
      </div>
    </>
  );
}
