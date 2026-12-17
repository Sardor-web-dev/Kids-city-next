'use client';

import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Heart, House, LayoutGrid, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

/** Нижнее меню на телефоне. */
export default function MobileNav() {
  const t = useTranslations('Store');
  const pathname = usePathname();
  const { count, ready, openCart } = useCart();
  const cur = (p: string) => (pathname === p ? ('page' as const) : undefined);
  return (
    <nav className="kc kc-mnav" aria-label={t('catalogue')}>
      <Link href="/" aria-current={cur('/')}>
        <House />
        {t('home')}
      </Link>
      <Link href="/catalogue" aria-current={cur('/catalogue')}>
        <LayoutGrid />
        {t('catalogue')}
      </Link>
      <Link href="/favorites" aria-current={cur('/favorites')}>
        <Heart />
        {t('favorites')}
      </Link>
      <button type="button" onClick={openCart} aria-current={cur('/cart')}>
        <ShoppingBag />
        {t('cart')}
        {ready && count > 0 && <i>{count}</i>}
      </button>
      <Link href="/profile" aria-current={cur('/profile')}>
        <User />
        {t('profile')}
      </Link>
    </nav>
  );
}
