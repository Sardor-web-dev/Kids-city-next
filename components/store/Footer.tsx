'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { softMotion } from './motion';
import { useGenderLink } from './Header';

/** Подвал в духе Apple: мелко, спокойно, всё по колонкам. Сверху полоска цветами пакета с логотипа. */
export default function Footer() {
  const t = useTranslations('Store');
  const seo = useTranslations('Seo');
  const genderLink = useGenderLink();

  return (
    <footer className="kc kc-ft">
      <div className="stripe" aria-hidden="true">
        <i /> <i /> <i /> <i />
      </div>
      <div className="kc-w cols">
        <div className="brand">
          <img src="/store/logo.webp" alt="Kids City" width={440} height={96} />
          <p>{t('footerAbout')}</p>
          <a href="tel:+998973970034" className="ph kc-num">
            +998 97 397 00 34
          </a>
        </div>
        <nav aria-label={t('catalogue')}>
          <b>{t('footerShop')}</b>
          <Link {...genderLink('girl')}>{t('navGirls')}</Link>
          <Link {...genderLink('boy')}>{t('navBoys')}</Link>
          <Link href="/#new">{t('navNew')}</Link>
          <Link href="/catalogue">{t('catalogue')}</Link>
        </nav>
        <nav aria-label={t('footerHelp')}>
          <b>{t('footerHelp')}</b>
          <Link href="/#shop">{t('navShop')}</Link>
          <Link href="/#faq">{t('navFaq')}</Link>
          <Link href="/size-guide">{seo('sizeLink')}</Link>
          <Link href="/profile">{t('profile')}</Link>
          <Link href="/favorites">{t('favorites')}</Link>
        </nav>
        <nav aria-label={t('footerFollow')}>
          <b>{t('footerFollow')}</b>
          <a href="https://www.instagram.com/kids_city_sam" target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href="https://t.me/kids_city_sam" target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
        </nav>
      </div>
      <div className="kc-w legal">
        <span>© {new Date().getFullYear()} Kids City, {t('city')}</span>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: softMotion() ? 'smooth' : 'auto' })}>
          {t('toTop')} ↑
        </button>
      </div>
    </footer>
  );
}
