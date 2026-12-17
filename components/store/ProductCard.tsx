'use client';

import { forwardRef, MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { formatPrice, tintOf, type Product } from '@/lib/store';
import { photo } from '@/lib/img';
import { useShopper } from './StoreProvider';
import Heart from './Heart';
import { useLocalePath } from '@/i18n/navigation';

/** Карточка в сетке. Клик открывает панель вещи, ссылка остаётся настоящей для поиска и новой вкладки. */
const ProductCard = forwardRef<HTMLDivElement, { product: Product; big?: boolean; fit?: number | null; priority?: boolean }>(
  function ProductCard({ product: p, big = false, fit = null, priority = false }, ref) {
    const t = useTranslations('Store');
    const lp = useLocalePath();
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
        initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`kc-c ${big ? 'big' : ''}`}
      >
        <a href={lp(`/products/${p.id}`)} className={`ph ${tintOf(p.id)}`} onClick={open} aria-label={p.name}>
          <img
            {...photo(p.image, big ? '(max-width: 620px) 100vw, 50vw' : '(max-width: 620px) 50vw, (max-width: 1000px) 33vw, 25vw')}
            alt="" loading={priority ? undefined : 'lazy'} />
          {fit !== null && (
            <span className="fit">
              <i />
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
        <a href={lp(`/products/${p.id}`)} onClick={open} tabIndex={-1} style={{ textDecoration: 'none', color: 'inherit' }}>
          <b className="n">{p.name}</b>
          <span className="p kc-num">
            {formatPrice(p.price)} {t('sum')}
          </span>
        </a>
      </motion.div>
    );
  },
);

export default ProductCard;
