import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { routing, isLocale } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  // Язык из адреса (/uz/…, /en/…). Для админки и служебных страниц вне [locale] берём выбор из cookie.
  let locale = await requestLocale;
  if (!isLocale(locale)) {
    const fromCookie = (await cookies()).get('locale')?.value;
    locale = isLocale(fromCookie) ? fromCookie : routing.defaultLocale;
  }
  return {
    locale,
    messages: (await import(`../langs/${locale}.json`)).default,
  };
});
