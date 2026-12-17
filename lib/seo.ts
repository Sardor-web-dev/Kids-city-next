/**
 * Всё для поисковиков и ИИ-ассистентов: адреса страниц на трёх языках, hreflang,
 * данные о магазине и разметка schema.org (JSON-LD).
 * Факты о магазине только те, что уже есть на сайте. Часы работы не указаны: их нет на сайте.
 */
import type { Metadata } from 'next';
import { routing, localePath, type AppLocale } from '@/i18n/routing';
import { HEIGHTS, ageFor, type Product } from '@/lib/store';

export const SITE = 'https://www.kidscity.uz';

export const STORE = {
  name: 'Kids City',
  phone: '+998973970034',
  phoneHuman: '+998 97 397 00 34',
  instagram: 'https://www.instagram.com/kids_city_sam',
  telegram: 'https://t.me/kids_city_sam',
  yandexMaps: 'https://yandex.uz/maps/org/157073967785',
  lat: 39.661719,
  lng: 66.964099,
  founded: '2020',
  street: {
    ru: 'ул. Бустонсарой (Бирлик, 24)',
    uz: 'Bo‘stonsaroy ko‘chasi (Birlik, 24)',
    en: 'Bustonsaroy St. (Birlik, 24)',
  } as Record<AppLocale, string>,
  city: { ru: 'Самарканд', uz: 'Samarqand', en: 'Samarkand' } as Record<AppLocale, string>,
  photo: '/store/shop.webp',
  logo: '/logo.png',
  og: '/og.jpg',
};

export const LANG_TAG: Record<AppLocale, string> = { ru: 'ru-UZ', uz: 'uz-UZ', en: 'en' };

/** Полный адрес страницы: abs('uz', '/catalogue') → https://www.kidscity.uz/uz/catalogue */
export const abs = (locale: string, path: string) => SITE + localePath(locale, path);

/** canonical и hreflang для страницы. path без языковой приставки, можно с ?query. */
export function alternates(locale: string, path: string): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[LANG_TAG[l]] = abs(l, path);
  languages['x-default'] = abs(routing.defaultLocale, path);
  return { canonical: abs(locale, path), languages };
}

/** Общие поля Open Graph для страницы. */
export function og(locale: string, path: string, title: string, description: string, image?: { url: string; alt: string }) {
  return {
    title,
    description,
    url: abs(locale, path),
    siteName: STORE.name,
    locale: LANG_TAG[locale as AppLocale] ?? 'ru-UZ',
    alternateLocale: routing.locales.filter(l => l !== locale).map(l => LANG_TAG[l]),
    type: 'website' as const,
    images: [image ?? { url: SITE + STORE.og, width: 1200, height: 630, alt: STORE.name }],
  };
}

export const priceRange = (products: Product[]) => {
  if (!products.length) return undefined;
  const ps = products.map(p => p.price);
  return `${Math.min(...ps)}–${Math.max(...ps)} UZS`;
};

const storeId = `${SITE}/#store`;
const siteId = `${SITE}/#website`;

/** Магазин как место на карте: для Google, Яндекса и ИИ-ассистентов. */
export function storeLd(locale: AppLocale, products: Product[], about: string) {
  return {
    '@type': ['ClothingStore', 'LocalBusiness'],
    '@id': storeId,
    name: STORE.name,
    description: about,
    url: abs(locale, '/'),
    logo: SITE + STORE.logo,
    image: [SITE + STORE.photo, SITE + STORE.og],
    telephone: STORE.phone,
    foundingDate: STORE.founded,
    priceRange: priceRange(products),
    currenciesAccepted: 'UZS',
    paymentAccepted: 'Cash, Credit Card',
    address: {
      '@type': 'PostalAddress',
      streetAddress: STORE.street[locale],
      addressLocality: STORE.city[locale],
      addressRegion: locale === 'ru' ? 'Самаркандская область' : locale === 'uz' ? 'Samarqand viloyati' : 'Samarkand Region',
      addressCountry: 'UZ',
    },
    geo: { '@type': 'GeoCoordinates', latitude: STORE.lat, longitude: STORE.lng },
    hasMap: STORE.yandexMaps,
    areaServed: { '@type': 'Country', name: 'Uzbekistan' },
    sameAs: [STORE.instagram, STORE.telegram, STORE.yandexMaps],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: STORE.phone,
      contactType: 'customer service',
      areaServed: 'UZ',
      availableLanguage: ['ru', 'uz'],
    },
  };
}

export function websiteLd(locale: AppLocale) {
  return {
    '@type': 'WebSite',
    '@id': siteId,
    url: abs(locale, '/'),
    name: STORE.name,
    inLanguage: LANG_TAG[locale],
    publisher: { '@id': storeId },
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map(it => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })),
  };
}

export function productLd(locale: AppLocale, p: Product, description: string) {
  const url = abs(locale, `/products/${p.id}`);
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: p.name,
    description,
    image: [p.image],
    sku: String(p.id),
    url,
    category: p.gender === 'girl' ? 'Apparel & Accessories > Clothing > Girls' : 'Apparel & Accessories > Clothing > Boys',
    audience: { '@type': 'PeopleAudience', suggestedGender: p.gender === 'girl' ? 'female' : 'male' },
    ...(p.sizes.length ? { size: p.sizes.map(s => `${s}`) } : {}),
    offers: {
      '@type': 'Offer',
      url,
      price: p.price,
      priceCurrency: 'UZS',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': storeId },
      availableAtOrFrom: { '@id': storeId },
      areaServed: { '@type': 'Country', name: 'Uzbekistan' },
    },
  };
}

export function itemListLd(locale: AppLocale, products: Product[]) {
  return {
    '@type': 'ItemList',
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: abs(locale, `/products/${p.id}`),
      name: p.name,
    })),
  };
}

/** Строки таблицы размеров: рост и примерный возраст. */
export const sizeRows = (locale: string) => HEIGHTS.map(h => ({ h, age: ageFor(h, locale) }));

/** <script type="application/ld+json"> без риска закрыть тег из данных. */
export const ldJson = (graph: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
