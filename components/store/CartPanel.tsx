'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { signIn, useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Minus, Plus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatPrice, tintOf } from '@/lib/store';
import { photo } from '@/lib/img';

type Done = { name: string; phone: string };
const CONTACT_KEY = 'kc-contact';

/** 901234567 → «90 123 45 67» */
const groupPhone = (d: string) => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');

/** Содержимое корзины. Одинаковое в выезжающей панели и на странице /cart. */
export default function CartPanel({ onClose, page = false }: { onClose?: () => void; page?: boolean }) {
  const t = useTranslations('Store');
  const { lines, total, setQuantity, clear, ready } = useCart();
  const { data: session, status } = useSession();
  const [done, setDone] = useState<Done | null>(null);
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<'cash' | 'cart'>('cash');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [phoneBad, setPhoneBad] = useState(false);

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CONTACT_KEY) || '{}');
      if (typeof c.phone === 'string') setPhone(c.phone);
      if (typeof c.address === 'string') setAddress(c.address);
      if (typeof c.surname === 'string') setSurname(c.surname);
      if (typeof c.name === 'string') setName(c.name);
    } catch {}
  }, []);

  useEffect(() => {
    const full = session?.user?.name?.trim();
    if (!full) return;
    const [first, ...rest] = full.split(/\s+/);
    setName(n => n || first);
    setSurname(s => s || rest.join(' '));
  }, [session?.user?.name]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (phone.length !== 9) {
      setPhoneBad(true);
      return;
    }
    setSending(true);
    setError('');
    const number = `+998 ${groupPhone(phone)}`;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          surname: surname.trim(),
          adress: address.trim(),
          number,
          email: session?.user?.email ?? '',
          payment,
          items: lines.map(l => ({ id: l.id, quantity: l.quantity, selectedSize: l.size })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error(data?.error || '');
      localStorage.setItem(CONTACT_KEY, JSON.stringify({ name, surname, phone, address }));
      setDone({ name: name.trim(), phone: number });
      clear();
    } catch (err) {
      setError((err as Error).message || t('orderError'));
    } finally {
      setSending(false);
    }
  };

  const Title = page ? 'h1' : 'h2';
  const closeBtn = onClose && (
    <button className="x" onClick={onClose} aria-label={t('close')}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  );

  if (done) {
    return (
      <div className="bd">
        <div className="kc-row sp" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <Title className={page ? 'kc-h2' : ''}>{t('orderDone')}</Title>
          {closeBtn}
        </div>
        <p style={{ fontSize: 18 }}>{t('orderDoneText', { name: done.name, phone: done.phone })}</p>
        <div className="kc-row">
          <Link href="/profile" className="kc-btn" onClick={onClose}>
            {t('myOrders')}
          </Link>
          {onClose ? (
            <button className="kc-btn ice" onClick={onClose}>
              {t('continueShopping')}
            </button>
          ) : (
            <Link href="/#catalog" className="kc-btn ice">
              {t('continueShopping')}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bd">
      <div className="kc-row sp" style={{ flexWrap: 'nowrap' }}>
        <Title className={page ? 'kc-h2' : ''}>{t('cartTitle')}</Title>
        {closeBtn}
      </div>

      {ready && lines.length === 0 && (
        <div style={{ display: 'grid', gap: 16, justifyItems: 'center', textAlign: 'center', padding: '50px 0' }}>
          <span style={{ width: 120, color: 'var(--kc-ink)' }}>
            <svg viewBox="0 0 100 66" aria-hidden="true">
              <path d="M50 40V30q0-5 4-7 6-3 5-9-2-7-9-7-7 0-9 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M50 38q4 0 8 3l34 17q4 4-2 5H10q-6-1-2-5l34-17q4-3 8-3z" fill="currentColor" />
            </svg>
          </span>
          <h3 className="kc-h3">{t('cartEmpty')}</h3>
          <p className="kc-dim">{t('cartEmptyText')}</p>
          <Link href="/#catalog" className="kc-btn" onClick={onClose}>
            {t('goShopping')}
          </Link>
        </div>
      )}

      {lines.length > 0 && (
        <>
          <div>
            {lines.map(l => (
              <div className="kc-li" key={l.key}>
                <Link href={`/products/${l.id}`} className={`t ${tintOf(l.id)}`} onClick={onClose}>
                  <img {...photo(l.image, '96px', 384)} alt="" />
                </Link>
                <div>
                  <b style={{ fontWeight: 500, lineHeight: 1.25, display: 'block' }}>{l.name}</b>
                  <span className="kc-dim">{t('lineSize', { size: l.size })}</span>
                  <div className="kc-num" style={{ fontWeight: 700 }}>
                    {formatPrice(l.price * l.quantity)} {t('sum')}
                  </div>
                </div>
                <span className="kc-step">
                  <button type="button" onClick={() => setQuantity(l.key, l.quantity - 1)} aria-label={t('smaller')}>
                    <Minus size={18} />
                  </button>
                  <span className="kc-num">{l.quantity}</span>
                  <button type="button" onClick={() => setQuantity(l.key, l.quantity + 1)} aria-label={t('bigger')}>
                    <Plus size={18} />
                  </button>
                </span>
              </div>
            ))}
          </div>
          <div className="kc-row sp kc-num" style={{ fontSize: 26, fontWeight: 700 }}>
            <span>{t('total')}</span>
            <span>
              {formatPrice(total)} {t('sum')}
            </span>
          </div>

          {status === 'unauthenticated' && (
            <div className="kc-note" style={{ display: 'grid', gap: 14 }}>
              <span>{t('loginToOrder')}</span>
              <button
                className="kc-btn"
                onClick={() => {
                  const u = new URL(window.location.href);
                  if (!page) u.searchParams.set('cart', '1');
                  signIn(undefined, { callbackUrl: u.pathname + u.search });
                }}
              >
                {t('signIn')}
              </button>
            </div>
          )}

          {status === 'authenticated' && session.user?.isBlocked && <p className="kc-note">{t('blockedOrder')}</p>}

          {status === 'authenticated' && !session.user?.isBlocked && (
            <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
              <h3 className="kc-h3" style={{ marginTop: 10 }}>
                {t('checkoutTitle')}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label className="kc-label">
                  <span>{t('name')}</span>
                  <input className="kc-in" required maxLength={60} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} />
                </label>
                <label className="kc-label">
                  <span>{t('surname')}</span>
                  <input className="kc-in" required maxLength={60} autoComplete="family-name" value={surname} onChange={e => setSurname(e.target.value)} />
                </label>
              </div>
              <label className="kc-label">
                <span>{t('phone')}</span>
                <span className="kc-phone">
                  <b>+998</b>
                  <input
                    className="kc-in kc-num"
                    required
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="90 123 45 67"
                    aria-invalid={phoneBad}
                    value={groupPhone(phone)}
                    onChange={e => {
                      let d = e.target.value.replace(/\D/g, '');
                      if (d.length > 9 && d.startsWith('998')) d = d.slice(3);
                      setPhone(d.slice(0, 9));
                      setPhoneBad(false);
                    }}
                  />
                </span>
                {phoneBad && <span className="kc-err">{t('phoneError')}</span>}
              </label>
              <label className="kc-label">
                <span>{t('address')}</span>
                <input
                  className="kc-in"
                  required
                  maxLength={300}
                  autoComplete="street-address"
                  placeholder={t('addressPh')}
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
              </label>
              <fieldset className="kc-label" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 500, marginBottom: 6 }}>{t('payment')}</legend>
                <div className="kc-pay">
                  <label>
                    <input type="radio" name="pay" checked={payment === 'cash'} onChange={() => setPayment('cash')} />
                    {t('cash')}
                  </label>
                  <label>
                    <input type="radio" name="pay" checked={payment === 'cart'} onChange={() => setPayment('cart')} />
                    {t('card')}
                  </label>
                </div>
              </fieldset>
              {error && <p className="kc-err">{error}</p>}
              <button className="kc-btn big" disabled={sending}>
                {sending ? t('sending') : t('placeOrder')}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
