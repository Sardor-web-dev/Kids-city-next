'use client';

import { Link } from '@/i18n/navigation';
import { signIn, useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { AnimatePresence } from 'framer-motion';
import { useFavorites } from '@/contexts/FavoritesContext';
import ProductCard from '@/components/store/ProductCard';

export default function FavoritesPage() {
  const t = useTranslations('Store');
  const { status } = useSession();
  const { items, loading } = useFavorites();

  return (
    <div className="kc kc-page">
      <div className="kc-w">
        <h1 className="kc-h2">{t('favorites')}</h1>
        {status === 'unauthenticated' && (
          <div className="kc-none" style={{ justifyItems: 'start', textAlign: 'left' }}>
            <p style={{ fontSize: 18 }}>{t('favSignInText')}</p>
            <button className="kc-btn" onClick={() => signIn(undefined, { callbackUrl: '/favorites' })}>
              {t('signIn')}
            </button>
          </div>
        )}
        {status === 'authenticated' && !loading && items.length === 0 && (
          <div className="kc-none" style={{ justifyItems: 'start', textAlign: 'left' }}>
            <p style={{ fontSize: 18 }}>{t('favEmpty')}</p>
            <Link href="/#catalog" className="kc-btn">
              {t('goShopping')}
            </Link>
          </div>
        )}
        {items.length > 0 && (
          <div className="kc-grid">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
