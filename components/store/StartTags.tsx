'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import type { Gender, Product } from '@/lib/store';
import { addSwing } from './motion';
import { useGenderLink } from './Header';
import Reveal from './Reveal';

/** Две бирки на верёвке: «Девочкам» и «Мальчикам». */
function Tag({ gender, items, delay }: { gender: Gender; items: Product[]; delay: number }) {
  const t = useTranslations('Store');
  const genderLink = useGenderLink();
  const ref = useRef<HTMLAnchorElement>(null);
  const swing = useRef<ReturnType<typeof addSwing> | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const s = addSwing(ref.current, 26);
    swing.current = s;
    // Качнуть, когда бирка показалась на экране
    const io = new IntersectionObserver(
      e => {
        if (e[0].isIntersecting) {
          setTimeout(() => s.kick(gender === 'girl' ? -14 : 14), delay * 1000 + 300);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      s.remove();
    };
  }, [gender, delay]);

  const link = genderLink(gender);
  return (
    <Reveal delay={delay}>
      <Link
        ref={ref}
        {...link}
        className={`kc-tag ${gender}`}
        onPointerEnter={e => e.pointerType === 'mouse' && swing.current?.kick(gender === 'girl' ? 6 : -6)}
      >
        {items.length >= 3 && (
          <span className="kc-tri" aria-hidden="true">
            {items.slice(0, 3).map(p => (
              <span key={p.id}>
                <img src={p.image} alt="" loading="lazy" />
              </span>
            ))}
          </span>
        )}
        <big>{gender === 'girl' ? t('navGirls') : t('navBoys')}</big>
        <p>
          {gender === 'girl' ? t('girlsText') : t('boysText')}. {t('models', { count: items.length })}
        </p>
        <u>
          {t('look')} <ArrowRight />
        </u>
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
        <div className="kc-tags">
          <Tag gender="girl" items={girls} delay={0} />
          <Tag gender="boy" items={boys} delay={0.1} />
        </div>
      </div>
    </section>
  );
}
