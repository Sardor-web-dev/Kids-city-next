import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { isLocale } from '@/i18n/routing';

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

/** Языковая часть адреса: /, /uz, /en. Неизвестный язык — 404. */
export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return children;
}
