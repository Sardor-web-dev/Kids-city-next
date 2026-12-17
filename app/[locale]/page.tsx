import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getProducts } from '@/lib/catalog';
import { alternates, faqLd, og, storeLd, websiteLd } from '@/lib/seo';
import type { AppLocale } from '@/i18n/routing';
import Hero from '@/components/store/Hero';
import StartTags from '@/components/store/StartTags';
import NewRail from '@/components/store/NewRail';
import Catalog from '@/components/store/Catalog';
import ShopSection from '@/components/store/ShopSection';
import Faq from '@/components/store/Faq';
import Story from '@/components/store/Story';
import JsonLd from '@/components/store/JsonLd';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Seo' });
  return {
    title: { absolute: t('homeTitle') },
    description: t('homeDesc'),
    alternates: alternates(locale, '/'),
    openGraph: og(locale, '/', t('homeTitle'), t('homeDesc')),
  };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  const products = await getProducts();
  const seo = await getTranslations({ locale, namespace: 'Seo' });
  const faq = await getTranslations({ locale, namespace: 'FAQ' });
  const story = await getTranslations({ locale, namespace: 'Store' });
  const faqItems = (['item1', 'item2', 'item3', 'item4', 'item5'] as const).map(k => ({ q: faq(`${k}.title`), a: faq(`${k}.content`) }));
  return (
    <>
      <JsonLd
        graph={[
          storeLd(locale, products, `${seo('homeDesc')} ${story('storyText')}`),
          websiteLd(locale),
          faqLd(faqItems),
        ]}
      />
      <Hero products={products} />
      <StartTags products={products} />
      {products.length > 2 && <NewRail products={products.slice(0, 8)} />}
      <Story />
      <Catalog products={products} />
      <ShopSection />
      <Faq />
    </>
  );
}
