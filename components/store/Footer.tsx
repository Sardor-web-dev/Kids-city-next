'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { startFlakes, softMotion, type Season } from './motion';
import { useGenderLink } from './Header';

export default function Footer({ season }: { season: Season }) {
  const t = useTranslations('Store');
  const host = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const genderLink = useGenderLink();

  useEffect(() => {
    if (!host.current || !cv.current) return;
    return startFlakes(cv.current, host.current, season);
  }, [season]);

  return (
    <footer ref={host} className="kc kc-ft" data-theme={season}>
      <div className="kc-w">
        <div style={{ display: 'grid', gap: 6 }}>
          <b style={{ fontSize: 20 }}>Kids City</b>
          <span style={{ maxWidth: '32ch' }}>{t('footerAbout')}</span>
          <a href="tel:+998973970034" style={{ fontWeight: 700, fontSize: 20 }}>
            +998 97 397 00 34
          </a>
        </div>
        <nav aria-label="Kids City">
          <Link {...genderLink('girl')}>{t('navGirls')}</Link>
          <Link {...genderLink('boy')}>{t('navBoys')}</Link>
          <Link href="/#shop">{t('navShop')}</Link>
          <Link href="/#faq">{t('navFaq')}</Link>
          <a href="https://www.instagram.com/kids_city_sam" target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href="https://t.me/kids_city_sam" target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
        </nav>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: softMotion() ? 'smooth' : 'auto' })}>
          {t('toTop')} ↑
        </button>
      </div>
      <div className="wd" aria-hidden="true">
        Kids City
      </div>
      <canvas ref={cv} aria-hidden="true" />
    </footer>
  );
}
