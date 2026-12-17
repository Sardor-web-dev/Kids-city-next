import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { getProduct, getProducts } from '@/lib/catalog';
import { formatPrice } from '@/lib/store';
import ProductView from '@/components/store/ProductView';
import ProductCard from '@/components/store/ProductCard';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const p = await getProduct(Number(id));
  if (!p) return {};
  const t = await getTranslations('Store');
  const description = `${p.description || p.name}. ${formatPrice(p.price)} ${t('sum')}. Kids City, Самарканд.`;
  return {
    title: `${p.name} · Kids City`,
    description,
    openGraph: { title: p.name, description, images: [{ url: p.image }] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) notFound();
  const t = await getTranslations('Store');
  const similar = (await getProducts()).filter(p => p.gender === product.gender && p.id !== product.id).slice(0, 4);

  return (
    <div className="kc kc-page">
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
