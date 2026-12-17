'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { formatPrice } from '@/lib/store';
import { photo } from '@/lib/img';

type OrderItem = { id: number; name: string; Image: string; quantity: number; selectedSize?: string; price?: number };
type Order = { id: string; createdAt: string; status: string; total?: number; items: OrderItem[] };

export default function Profile() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const t = useTranslations('Store');
  const locale = useLocale();

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/orders/user')
      .then(r => (r.ok ? r.json() : { orders: [] }))
      .then(d => setOrders(Array.isArray(d.orders) ? d.orders : []))
      .catch(() => setOrders([]));
  }, [status]);

  if (status === 'loading') return <div className="kc kc-center" />;

  if (status === 'unauthenticated' || !session) {
    return (
      <div className="kc kc-center">
        <div>
          <h1 className="kc-h2">{t('signedOutTitle')}</h1>
          <p style={{ fontSize: 18 }}>{t('profileText')}</p>
          <button className="kc-btn" onClick={() => signIn(undefined, { callbackUrl: '/profile' })}>
            {t('signIn')}
          </button>
        </div>
      </div>
    );
  }

  const statusText = (s: string) =>
    s === 'done' ? t('statusDone') : s === 'canceled' ? t('statusCanceled') : t('statusProcess');
  const date = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === 'en' ? 'en-GB' : locale === 'uz' ? 'uz-Latn-UZ' : 'ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <div className="kc kc-page">
      <div className="kc-w" style={{ display: 'grid', gap: 'clamp(28px,4vw,48px)' }}>
        <div className="kc-row sp" style={{ alignItems: 'flex-end' }}>
          <div style={{ display: 'grid', gap: 10 }}>
            <h1 className="kc-h2">{session.user?.name || t('profile')}</h1>
            <span className="kc-dim">{session.user?.email}</span>
          </div>
          <div className="kc-row">
            {session.user?.role === 'ADMIN' && (
              <Link href="/admin" className="kc-btn ice">
                {t('admin')}
              </Link>
            )}
            <button className="kc-btn ice" onClick={() => signOut({ callbackUrl: '/' })}>
              {t('signOut')}
            </button>
          </div>
        </div>

        {session.user?.isBlocked && <p className="kc-note">{t('blockedOrder')}</p>}

        <section style={{ display: 'grid', gap: 18 }}>
          <h2 className="kc-h3" style={{ fontSize: 28 }}>
            {t('myOrders')}
          </h2>
          {orders !== null && orders.length === 0 && (
            <div className="kc-box" style={{ display: 'grid', gap: 14, justifyItems: 'start' }}>
              <p style={{ fontSize: 18 }}>{t('noOrders')}</p>
              <Link href="/#catalog" className="kc-btn">
                {t('goShopping')}
              </Link>
            </div>
          )}
          <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))' }}>
            {orders?.map(o => (
              <article key={o.id} className="kc-box" style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
                <div className="kc-row sp">
                  <b>{t('orderFrom', { date: date(o.createdAt) })}</b>
                  <span className={`kc-status ${o.status}`}>{statusText(o.status)}</span>
                </div>
                {o.items.map((it, i) => (
                  <div key={i} className="kc-row" style={{ flexWrap: 'nowrap' }}>
                    <img {...photo(it.Image, '56px', 384)} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flex: 'none' }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 500 }}>{it.name}</div>
                      <span className="kc-dim" style={{ fontSize: 15 }}>
                        {it.selectedSize ? `${t('lineSize', { size: it.selectedSize })} · ` : ''}
                        {t('qty', { count: it.quantity })}
                      </span>
                    </div>
                  </div>
                ))}
                {typeof o.total === 'number' && o.total > 0 && (
                  <div className="kc-row sp kc-num" style={{ fontWeight: 700, fontSize: 19 }}>
                    <span>{t('total')}</span>
                    <span>
                      {formatPrice(o.total)} {t('sum')}
                    </span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
