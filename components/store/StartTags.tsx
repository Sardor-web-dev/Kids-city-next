'use client';

import { useRef, PointerEvent } from 'react';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { ChevronRight } from 'lucide-react';
import type { Gender, Product } from '@/lib/store';
import { photo } from '@/lib/img';
import { softMotion } from './motion';
import { useGenderLink } from './Header';
import Reveal from './Reveal';

/**
 * Плитка «Девочкам» или «Мальчикам». Внизу веер из трёх вещей: при наведении он раскрывается,
 * а сама плитка чуть наклоняется за курсором, как карточки на Apple TV.
 */
function Tile({ gender, items, delay }: { gender: Gender; items: Product[]; delay: number }) {
  const t = useTranslations('Store');
  const genderLink = useGenderLink();
  const ref = useRef<HTMLAnchorElement>(null);

  const tilt = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || !softMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const untilt = () => {
    ref.current?.style.removeProperty('--rx');
    ref.current?.style.removeProperty('--ry');
  };

  const link = genderLink(gender);
  return (
    <Reveal delay={delay} className="kc-tile-w">
      <Link ref={ref} {...link} className={`kc-tile ${gender}`} onPointerMove={tilt} onPointerLeave={untilt}>
        <span className="txt">
          <span className="kc-eyebrow">{t('models', { count: items.length })}</span>
          <b>{gender === 'girl' ? t('navGirls') : t('navBoys')}</b>
          <span className="d">{gender === 'girl' ? t('girlsText') : t('boysText')}</span>
          <span className="kc-more">
            {t('look')} <ChevronRight />
          </span>
        </span>
        <span className="fan" aria-hidden="true">
          {items.slice(0, 3).map((p, i) => (
            <span key={p.id} className={`f f${i}`}>
              <img {...photo(p.image, '230px', 640)} alt="" loading="lazy" />
            </span>
          ))}
        </span>
        <span className="glare" aria-hidden="true" />
      </Link>
    </Reveal>
  );
}

export default function StartTags({ products }: { products: Product[] }) {
  const t = useTranslations('Store');
  const girls = products.filter(p => p.gender === 'girl');
  const boys = products.filter(p => p.gender === 'boy');
  return (
    <section className="kc kc-sec">
      <div className="kc-w">
        <Reveal className="kc-hdr">
          <h2 className="kc-h2">{t('startTitle')}</h2>
        </Reveal>
        <div className="kc-tiles">
          <Tile gender="girl" items={girls} delay={0} />
          <Tile gender="boy" items={boys} delay={0.08} />
        </div>
      </div>
    </section>
  );
}
