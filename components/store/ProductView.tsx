'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useCart } from '@/contexts/CartContext';
import { formatPrice, sizeForHeight, tintOf, type Product } from '@/lib/store';
import { photo } from '@/lib/img';
import { useShopper } from './StoreProvider';
import { flyToBag } from './fly';
import Heart from './Heart';
import SizePicker from './SizePicker';
import { Link } from '@/i18n/navigation';

/** Страница вещи: большое фото, размеры с возрастом, кнопка в корзину. */
export default function ProductView({ product: p }: { product: Product }) {
  const t = useTranslations('Store');
  const seo = useTranslations('Seo');
  const locale = useLocale();
  const { height } = useShopper();
  const { add, openCart } = useCart();
  const [size, setSize] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  const picked = useRef(false);

  // Рост, выбранный на ленте, подставляем, пока покупатель сам не выбрал размер
  useEffect(() => {
    if (!picked.current) setSize(sizeForHeight(p, height));
  }, [p, height]);

  const onAdd = () => {
    if (size === null) {
      setHint(true);
      return;
    }
    add(p, size);
    flyToBag(img.current, p.image);
    toast(t('added'), { action: { label: t('openCart'), onClick: openCart } });
  };

  return (
    <div className="kc-pp">
      <div className={`ph ${tintOf(p.id)}`}>
        <img ref={img} {...photo(p.image, '(max-width: 820px) 100vw, 50vw')} alt={p.name} />
        <Heart product={p} />
      </div>
      <div className="info">
        <div style={{ display: 'grid', gap: 12 }}>
          <h1>{p.name}</h1>
          <div className="kc-pz kc-num">
            {formatPrice(p.price)} {t('sum')}
          </div>
        </div>
        {p.description && <p style={{ fontSize: 18, lineHeight: 1.5 }}>{p.description}</p>}
        <SizePicker
          sizes={p.sizes}
          value={size}
          locale={locale}
          label={t('heightCm')}
          onChange={s => {
            picked.current = true;
            setSize(s);
            setHint(false);
          }}
        />
        {hint && <p className="kc-err">{t('chooseSize')}</p>}
        <button className="kc-btn big" onClick={onAdd}>
          {size === null ? t('chooseSize') : t('addToCart')}
        </button>
        <p className="kc-note">
          {t('deliveryNote')}{' '}
          <Link href="/size-guide" className="kc-link">
            {seo('sizeLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
