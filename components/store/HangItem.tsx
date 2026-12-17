'use client';

import { useEffect, useRef } from 'react';
import type { Product } from '@/lib/store';
import { photo } from '@/lib/img';
import { addSwing } from './motion';
import { HangerSvg } from './Hanger';
import { useLocalePath } from '@/i18n/navigation';

/** Фото вещи на проволочной вешалке. Качается от курсора, ленты и прокрутки штанги. */
export default function HangItem({
  product,
  index = 0,
  onOpen,
  canOpen = () => true,
  startKick = 0,
  group = 'hero',
}: {
  product: Product;
  index?: number;
  onOpen: (p: Product) => void;
  canOpen?: () => boolean;
  startKick?: number;
  group?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const lp = useLocalePath();
  const swing = useRef<ReturnType<typeof addSwing> | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const s = addSwing(ref.current, 14 + (index % 3) * 3, startKick, group);
    swing.current = s;
    return () => s.remove();
  }, [index, startKick, group]);

  return (
    <a
      ref={ref}
      className="kc-hang"
      href={lp(`/products/${product.id}`)}
      aria-label={product.name}
      draggable={false}
      style={{ '--d': `${index * 70}ms` } as React.CSSProperties}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (canOpen()) onOpen(product);
      }}
    >
      <span className="in">
        <HangerSvg />
        <span className="card">
          <span className="clip l" />
          <span className="clip r" />
          <img {...photo(product.image, '(max-width: 820px) 27vw, 200px', 640)} alt="" draggable={false} loading={group === 'hero' ? undefined : 'lazy'} />
        </span>
      </span>
    </a>
  );
}
