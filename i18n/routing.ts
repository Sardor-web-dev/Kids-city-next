import { defineRouting } from 'next-intl/routing';

/**
 * Языки сайта и их адреса.
 * Русский без приставки (kidscity.uz/catalogue), узбекский и английский с приставкой
 * (kidscity.uz/uz/catalogue, kidscity.uz/en/catalogue), чтобы поисковики видели и
 * индексировали каждую версию отдельно.
 */
export const routing = defineRouting({
  locales: ['ru', 'uz', 'en'],
  defaultLocale: 'ru',
  localePrefix: 'as-needed',
  // Язык браузера не угадываем: в Узбекистане много телефонов на английском,
  // а покупатели говорят по-русски и по-узбекски. Выбор посетителя помним сами в middleware.
  localeDetection: false,
  localeCookie: { name: 'locale', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' },
  // hreflang ставим в <head> каждой страницы сами, с учётом ?gender=
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];

export const isLocale = (v: unknown): v is AppLocale => typeof v === 'string' && (routing.locales as readonly string[]).includes(v);

/** Путь страницы на нужном языке: localePath('uz', '/catalogue') → '/uz/catalogue'. */
export function localePath(locale: string, path: string) {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (locale === routing.defaultLocale || !isLocale(locale)) return p;
  return p === '/' ? `/${locale}` : `/${locale}${p}`;
}

/** Убирает языковую приставку: '/uz/catalogue' → '/catalogue'. */
export function stripLocale(path: string) {
  const m = path.match(/^\/(uz|en)(?=\/|$)/);
  return m ? path.slice(m[0].length) || '/' : path;
}
