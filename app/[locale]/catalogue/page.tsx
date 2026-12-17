import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getProducts } from '@/lib/catalog';
import { abs, alternates, breadcrumbLd, itemListLd, og } from '@/lib/seo';
import type { AppLocale } from '@/i18n/routing';
import Catalog from '@/components/store/Catalog';
import JsonLd from '@/components/store/JsonLd';

type Props = { params: Promise<{ locale: AppLocale }>; searchParams: Promise<{ gender?: string }> };

const pathOf = (gender?: string) => (gender === 'girl' || gender === 'boy' ? `/catalogue?gender=${gender}` : '/catalogue');

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { gender } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'Seo' });
  const title = gender === 'girl' ? t('catalogGirlTitle') : gender === 'boy' ? t('catalogBoyTitle') : t('catalogTitle');
  const description = gender === 'girl' ? t('catalogGirlDesc') : gender === 'boy' ? t('catalogBoyDesc') : t('catalogDesc');
  const path = pathOf(gender);
  return { title: { absolute: title }, description, alternates: alternates(locale, path), openGraph: og(locale, path, title, description) };
}

export default async function Catalogue({ params, searchParams }: Props) {
  const { locale } = await params;
  const { gender } = await searchParams;
  if (gender && gender !== 'boy' && gender !== 'girl') notFound();
  const products = await getProducts();
  const t = await getTranslations({ locale, namespace: 'Seo' });
  const s = await getTranslations({ locale, namespace: 'Store' });
  const shown = gender ? products.filter(p => p.gender === gender) : products;
  const h1 = gender === 'girl' ? t('h1Girls') : gender === 'boy' ? t('h1Boys') : undefined;
  const crumbs = [
    { name: t('breadHome'), url: abs(locale, '/') },
    { name: s('catalogTitle'), url: abs(locale, '/catalogue') },
    ...(h1 ? [{ name: h1, url: abs(locale, pathOf(gender)) }] : []),
  ];
  return (
    <>
      <JsonLd graph={[itemListLd(locale, shown), breadcrumbLd(crumbs)]} />
      <Catalog products={products} initialGender={gender as 'boy' | 'girl' | undefined} page title={h1} />
    </>
  );
}
