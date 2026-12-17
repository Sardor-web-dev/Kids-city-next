import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { getProduct, getProducts } from '@/lib/catalog';
import { formatPrice, type Product } from '@/lib/store';
import { abs, alternates, breadcrumbLd, og, productLd } from '@/lib/seo';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import ProductView from '@/components/store/ProductView';
import ProductCard from '@/components/store/ProductCard';
import JsonLd from '@/components/store/JsonLd';

type Props = { params: Promise<{ locale: AppLocale; id: string }> };

async function texts(locale: AppLocale, p: Product) {
  const t = await getTranslations({ locale, namespace: 'Seo' });
  const price = formatPrice(p.price);
  const sizes = p.sizes.length ? t('productSizes', { sizes: p.sizes.join(', ') }) : '';
  const own = p.description && p.description !== p.name ? ` ${p.description.replace(/\s+/g, ' ').trim()}` : '';
  return {
    title: t('productTitle', { name: p.name, price }),
    description: t('productDesc', { name: p.name, gender: p.gender, sizes, price }) + own,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const p = await getProduct(Number(id));
  if (!p) return {};
  const { title, description } = await texts(locale, p);
  const path = `/products/${p.id}`;
  return {
    title: { absolute: title },
    description: description.slice(0, 300),
    alternates: alternates(locale, path),
    openGraph: og(locale, path, title, description, { url: p.image, alt: p.name }),
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, id } = await params;
  const product = await getProduct(Number(id));
  if (!product) notFound();
  const t = await getTranslations('Store');
  const seo = await getTranslations({ locale, namespace: 'Seo' });
  const { description } = await texts(locale, product);
  const section = product.gender === 'girl' ? seo('h1Girls') : seo('h1Boys');
  const crumbs = [
    { name: seo('breadHome'), url: abs(locale, '/') },
    { name: section, url: abs(locale, `/catalogue?gender=${product.gender}`) },
    { name: product.name, url: abs(locale, `/products/${product.id}`) },
  ];
  const similar = (await getProducts()).filter(p => p.gender === product.gender && p.id !== product.id).slice(0, 4);

  return (
    <div className="kc kc-page">
      <JsonLd graph={[productLd(locale, product, description), breadcrumbLd(crumbs)]} />
      <div className="kc-w" style={{ display: 'grid', gap: 18 }}>
        <Link href={`/catalogue?gender=${product.gender}`} className="kc-crumb">
          <ArrowLeft /> {product.gender === 'girl' ? t('navGirls') : t('navBoys')}
        </Link>
        <ProductView product={product} />
      </div>
      {similar.length > 0 && (
        <div className="kc-w" style={{ marginTop: 'clamp(64px,8vw,120px)' }}>
          <h2 className="kc-h2" style={{ fontSize: 'clamp(32px,4vw,56px)' }}>
            {product.gender === 'girl' ? t('similarGirl') : t('similarBoy')}
          </h2>
          <div className="kc-grid" style={{ paddingBottom: 0 }}>
            {similar.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
