import { getTranslations } from 'next-intl/server';
import CartPanel from '@/components/store/CartPanel';

export async function generateMetadata() {
  const t = await getTranslations('Store');
  return { title: t('cart'), robots: { index: false } };
}

export default function CartPage() {
  return (
    <div className="kc kc-page">
      <div className="kc-w" style={{ maxWidth: 760 }}>
        <div className="kc-box" style={{ padding: 0 }}>
          <CartPanel page />
        </div>
      </div>
    </div>
  );
}
