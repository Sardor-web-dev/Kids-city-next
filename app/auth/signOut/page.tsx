'use client';

import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';

export default function SignOutPage() {
  const t = useTranslations('Store');
  return (
    <div className="kc kc-center">
      <div>
        <h1 className="kc-h2">Kids City</h1>
        <button className="kc-btn" onClick={() => signOut({ callbackUrl: '/' })}>
          {t('signOut')}
        </button>
      </div>
    </div>
  );
}
