'use client';

import { Heart as HeartIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFavorites } from '@/contexts/FavoritesContext';
import type { Product } from '@/lib/store';

export default function Heart({ product, className = '' }: { product: Product; className?: string }) {
  const t = useTranslations('Store');
  const { has, toggle } = useFavorites();
  const on = has(product.id);
  return (
    <button
      type="button"
      className={`kc-heart ${className}`}
      aria-pressed={on}
      aria-label={on ? t('favDel') : t('favAdd')}
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        toggle(product);
      }}
    >
      <HeartIcon />
    </button>
  );
}
