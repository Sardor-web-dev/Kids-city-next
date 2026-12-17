'use client';

import { forwardRef, MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { formatPrice, tintOf, type Product } from '@/lib/store';
import { useShopper } from './StoreProvider';
import Heart from './Heart';

/** Карточка в сетке. Клик открывает панель вещи, ссылка остаётся настоящей для поиска и новой вкладки. */
const ProductCard = forwardRef<HTMLDivElement, { product: Product; big?: boolean; fit?: number | null; priority?: boolean }>(
  function ProductCard({ product: p, big = false, fit = null, priority = false }, ref) {
    const t = useTranslations('Store');
    const { openProduct } = useShopper();
    const open = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      openProduct(p);
    };
    return (
      <motion.div
        ref={ref}
        layout
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
        className={`kc-c ${big ? 'big' : ''}`}
      >
        <a href={`/products/${p.id}`} className={`ph ${tintOf(p.id)}`} onClick={open} aria-label={p.name}>
          <img src={p.image} alt="" loading={priority ? undefined : 'lazy'} />
          {fit !== null && (
            <span className="fit">
              {fit} {t('cm')}
            </span>
          )}
          <span className="szl" aria-hidden="true">
            {p.sizes.slice(0, 8).map(s => (
              <i key={s}>{s}</i>
            ))}
          </span>
        </a>
        <Heart product={p} />
        <a href={`/products/${p.id}`} onClick={open} tabIndex={-1} style={{ textDecoration: 'none', color: 'inherit' }}>
          <b>{p.name}</b>
          <span className="p kc-num">
            {formatPrice(p.price)} {t('sum')}
          </span>
        </a>
      </motion.div>
    );
  },
);

export default ProductCard;
