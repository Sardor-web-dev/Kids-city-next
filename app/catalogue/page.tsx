import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getProducts } from '@/lib/catalog';
import Catalog from '@/components/store/Catalog';

type Props = { searchParams: Promise<{ gender?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  const { gender } = await searchParams;
  const t = await getTranslations('Store');
  const what = gender === 'girl' ? t('navGirls') : gender === 'boy' ? t('navBoys') : t('catalogTitle');
  return { title: `${what} · Kids City` };
}

export default async function Catalogue({ searchParams }: Props) {
  const { gender } = await searchParams;
  if (gender && gender !== 'boy' && gender !== 'girl') notFound();
  const products = await getProducts();
  return <Catalog products={products} initialGender={gender as 'boy' | 'girl' | undefined} page />;
}
