'use client';

import { FormEvent, Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { Eye, EyeOff } from 'lucide-react';

function SignIn() {
  const t = useTranslations('Store');
  const params = useSearchParams();
  // Возвращаем туда, откуда пришли, но только на свой сайт
  const raw = params.get('callbackUrl') || '/';
  const callbackUrl = (() => {
    try {
      const u = new URL(raw, window.location.origin);
      return u.origin === window.location.origin ? u.pathname + u.search + u.hash : '/';
    } catch {
      return '/';
    }
  })();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [staff, setStaff] = useState(false);

  async function login(e: FormEvent) {
    e.preventDefault();
    setError('');
    const res = await signIn('credentials', { redirect: false, email, password });
    if (res?.error) setError(t('wrongLogin'));
    else if (res?.ok) window.location.href = callbackUrl;
  }

  return (
    <div className="kc kc-center">
      <div className="kc-box" style={{ width: 'min(460px, 100%)', textAlign: 'left', justifyItems: 'stretch', display: 'grid', gap: 18 }}>
        <img src="/store/logo.webp" alt="Kids City" width={440} height={96} style={{ width: 170, height: 'auto' }} />
        <h1 className="kc-h2" style={{ fontSize: 'clamp(32px,4vw,44px)' }}>
          {t('welcome')}
        </h1>
        <p className="kc-dim">{t('welcomeText')}</p>
        <button className="kc-btn w big" style={{ boxShadow: 'inset 0 0 0 1.5px var(--kc-ln)' }} onClick={() => signIn('google', { callbackUrl })}>
          <FcGoogle size={24} /> {t('withGoogle')}
        </button>
        <button className="kc-btn big" onClick={() => signIn('github', { callbackUrl })}>
          <FaGithub size={22} /> {t('withGithub')}
        </button>
        {!staff ? (
          <button className="kc-crumb" style={{ justifySelf: 'center' }} onClick={() => setStaff(true)}>
            {t('staff')}
          </button>
        ) : (
          <form onSubmit={login} style={{ display: 'grid', gap: 12, borderTop: '1.5px solid var(--kc-ln)', paddingTop: 18 }}>
            <b>{t('staff')}</b>
            <label className="kc-label">
              <span>{t('email')}</span>
              <input className="kc-in" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            <label className="kc-label">
              <span>{t('password')}</span>
              <span style={{ position: 'relative', display: 'block' }}>
                <input
                  className="kc-in"
                  type={show ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ paddingRight: 52 }}
                />
                <button
                  type="button"
                  onClick={() => setShow(s => !s)}
                  aria-label={t('showPassword')}
                  aria-pressed={show}
                  style={{ position: 'absolute', right: 6, top: 6, width: 40, height: 40, display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--kc-dim)' }}
                >
                  {show ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </span>
            </label>
            {error && <p className="kc-err">{error}</p>}
            <button className="kc-btn">{t('signIn')}</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignIn />
    </Suspense>
  );
}
