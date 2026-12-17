'use client';

import { useEffect, useRef } from 'react';
import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { localePath } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useShopper } from './StoreProvider';
import type { Gender } from '@/lib/store';

const LANGS = [
  { code: 'ru', label: 'RU', name: 'Русский' },
  { code: 'uz', label: 'UZ', name: 'O‘zbekcha' },
  { code: 'en', label: 'EN', name: 'English' },
];

export function LangSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Store');
  return (
    <div className="kc-lang" role="group" aria-label={t('language')}>
      {LANGS.map(l => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={locale === l.code}
          title={l.name}
          aria-label={l.name}
          onClick={() => {
            if (l.code === locale) return;
            document.cookie = `locale=${l.code}; path=/; max-age=31536000; samesite=lax`;
            // У каждого языка свой адрес (/uz/…, /en/…). Перезагружаем страницу целиком,
            // чтобы язык сменился и в шапке, и в тексте страницы.
            const { search, hash } = window.location;
            window.location.assign(localePath(l.code, pathname) + search + hash);
          }}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

/** Ссылки «Девочкам» и «Мальчикам»: на главной фильтруют каталог на месте, на других страницах ведут в каталог. */
export function useGenderLink() {
  const pathname = usePathname();
  const { setFilterGender, setHeightOn } = useShopper();
  return (g: Gender) => ({
    href: `/catalogue?gender=${g}`,
    onClick: (e: React.MouseEvent) => {
      if (pathname !== '/' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = document.getElementById('catalog');
      if (!el) return;
      e.preventDefault();
      setFilterGender(g);
      setHeightOn(false);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  });
}

export function BagButton() {
  const t = useTranslations('Store');
  const { count, ready, openCart, bump } = useCart();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const b = ref.current;
    if (!b || !bump) return;
    // подпрыгивает, когда вещь «долетела»
    const id = setTimeout(() => {
      b.classList.remove('hop');
      void b.offsetWidth;
      b.classList.add('hop');
    }, 700);
    return () => clearTimeout(id);
  }, [bump]);
  return (
    <button ref={ref} id="kc-bag" type="button" className="kc-icon kc-bag" onClick={openCart} aria-label={`${t('cart')}${count ? `, ${count}` : ''}`}>
      <ShoppingBag />
      {ready && count > 0 && <i>{count}</i>}
    </button>
  );
}

export default function Header() {
  const t = useTranslations('Store');
  const pathname = usePathname();
  const genderLink = useGenderLink();
  return (
    <header className="kc kc-hd">
      <div className="kc-w">
        <Link href="/" className="logo" aria-label={t('toHome')}>
          <img src="/store/logo.webp" alt="Kids City" width={440} height={96} />
        </Link>
        <nav aria-label={t('catalogue')}>
          <Link {...genderLink('girl')}>{t('navGirls')}</Link>
          <Link {...genderLink('boy')}>{t('navBoys')}</Link>
          <Link href="/#new">{t('navNew')}</Link>
          <Link href="/#shop">{t('navShop')}</Link>
          <Link href="/#faq">{t('navFaq')}</Link>
        </nav>
        <div className="tools">
          <LangSwitch />
          <Link href="/favorites" className="kc-icon desk" aria-label={t('favorites')} aria-current={pathname === '/favorites' ? 'page' : undefined}>
            <Heart />
          </Link>
          <Link href="/profile" className="kc-icon desk" aria-label={t('profile')} aria-current={pathname === '/profile' ? 'page' : undefined}>
            <User />
          </Link>
          <BagButton />
        </div>
      </div>
    </header>
  );
}
