'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { X, ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useCart } from '@/contexts/CartContext';
import { formatPrice, sizeForHeight, tintOf, type Product } from '@/lib/store';
import { photo } from '@/lib/img';
import { useShopper } from './StoreProvider';
import { flyToBag } from './fly';
import Heart from './Heart';
import SizePicker from './SizePicker';

/** Карточка вещи, выезжает справа (на телефоне снизу). */
export default function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const t = useTranslations('Store');
  const locale = useLocale();
  const { height } = useShopper();
  const { add, openCart } = useCart();
  // Держим последнюю вещь, пока панель уезжает
  const [shown, setShown] = useState<Product | null>(product);
  const [size, setSize] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (product) {
      setShown(product);
      setSize(sizeForHeight(product, height));
      setHint(false);
    }
    // рост берём на момент открытия
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  const p = shown;

  const onAdd = () => {
    if (!p) return;
    if (size === null) {
      setHint(true);
      return;
    }
    add(p, size);
    flyToBag(imgRef.current, p.image);
    toast(t('added'), { action: { label: t('openCart'), onClick: openCart } });
    onClose();
  };

  return (
    <Dialog.Root open={!!product} onOpenChange={o => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="kc-veil" />
        <Dialog.Content className="kc kc-dr" aria-describedby={undefined}>
          {p && (
            <>
              <div className={`im ${tintOf(p.id)}`}>
                <img ref={imgRef} {...photo(p.image, '(max-width: 620px) 100vw, 560px')} alt={p.name} />
                <Heart product={p} />
                <Dialog.Close className="x" aria-label={t('close')}>
                  <X />
                </Dialog.Close>
              </div>
              <div className="bd">
                <div style={{ display: 'grid', gap: 8 }}>
                  <Dialog.Title asChild>
                    <h2>{p.name}</h2>
                  </Dialog.Title>
                  <div className="kc-pz kc-num">
                    {formatPrice(p.price)} {t('sum')}
                  </div>
                  {p.description && <p className="kc-dim">{p.description}</p>}
                </div>
                <SizePicker
                  sizes={p.sizes}
                  value={size}
                  locale={locale}
                  label={t('heightCm')}
                  onChange={s => {
                    setSize(s);
                    setHint(false);
                  }}
                />
                {hint && <p className="kc-err">{t('chooseSize')}</p>}
                <p className="kc-note">{t('deliveryNote')}</p>
                <button className="kc-btn big" onClick={onAdd}>
                  {size === null ? t('chooseSize') : t('addToCart')}
                </button>
                <Link href={`/products/${p.id}`} className="kc-crumb" onClick={onClose} style={{ justifySelf: 'start' }}>
                  {t('details')} <ArrowRight />
                </Link>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
