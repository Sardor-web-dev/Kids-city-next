'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { toProduct, type ClothRow, type Product } from '@/lib/store';

type FavoritesContextType = {
  /** Избранные товары. Пока пользователь не вошёл, список пустой. */
  items: Product[];
  loading: boolean;
  has: (id: number) => boolean;
  toggle: (product: Product) => void;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('FavoritesProvider is missing');
  return context;
};

/** Избранное грузим один раз на всё приложение, а не в каждой карточке. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const t = useTranslations('Store');
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      setItems([]);
      setLoading(false);
      return;
    }
    let alive = true;
    fetch('/api/favorites')
      .then(r => (r.ok ? r.json() : []))
      .then((rows: { cloth?: ClothRow | null }[]) => {
        if (!alive || !Array.isArray(rows)) return;
        setItems(rows.map(r => r.cloth).filter((c): c is ClothRow => !!c).map(toProduct));
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [status]);

  const has = useCallback((id: number) => items.some(p => p.id === id), [items]);

  const toggle = useCallback(
    async (product: Product) => {
      if (status !== 'authenticated') {
        toast(t('favLogin'), { action: { label: t('signIn'), onClick: () => signIn() } });
        return;
      }
      const exists = items.some(p => p.id === product.id);
      setItems(prev => (exists ? prev.filter(p => p.id !== product.id) : [product, ...prev]));
      try {
        const res = exists
          ? await fetch(`/api/favorites/${product.id}`, { method: 'DELETE' })
          : await fetch('/api/favorites/add', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ clothId: product.id }),
            });
        if (!res.ok) throw new Error(String(res.status));
        toast(exists ? t('favRemoved') : t('favAdded'));
      } catch {
        setItems(prev => (exists ? [product, ...prev] : prev.filter(p => p.id !== product.id)));
        toast.error(t('favError'));
      }
    },
    [items, status, t],
  );

  const value = useMemo(() => ({ items, loading, has, toggle }), [items, loading, has, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
