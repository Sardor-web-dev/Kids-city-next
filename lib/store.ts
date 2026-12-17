/**
 * Общие для сервера и браузера типы и правила витрины.
 * Здесь нет обращений к базе, поэтому файл можно импортировать в клиентские компоненты.
 */

export type Gender = 'girl' | 'boy';

export type Product = {
  id: number;
  name: string;
  description: string;
  image: string;
  gender: Gender;
  price: number;
  /** Размеры по росту в сантиметрах, по возрастанию: 95, 100, 110… */
  sizes: number[];
};

/** Строка из таблицы Cloth в том виде, как её отдаёт Prisma или API сайта. */
export type ClothRow = {
  id: number;
  name: string;
  description: string;
  Image: string;
  gender: string;
  price: number;
  size: string[];
};

export function toProduct(row: ClothRow): Product {
  const sizes = [...new Set(row.size.map(s => parseInt(s, 10)).filter(n => Number.isFinite(n) && n > 0))].sort(
    (a, b) => a - b,
  );
  return {
    id: row.id,
    name: row.name.trim(),
    description: (row.description || '').trim(),
    image: row.Image,
    gender: row.gender === 'boy' ? 'boy' : 'girl',
    price: row.price,
    sizes,
  };
}

export type Locale = 'ru' | 'uz' | 'en';

/** Отметки на сантиметровой ленте: стандартная детская размерная сетка. */
export const HEIGHTS = [56, 62, 68, 74, 80, 86, 92, 98, 104, 110, 116, 122, 128, 134, 140, 146, 152, 158, 164];
export const DEFAULT_HEIGHT = 110;
export const MIN_HEIGHT = HEIGHTS[0];
export const MAX_HEIGHT = HEIGHTS[HEIGHTS.length - 1];

/**
 * Китайские и турецкие размеры идут с шагом 5–10 см (95, 100, 110…).
 * Вещь подходит ребёнку, если её размер отличается от роста не больше чем на 5 см.
 */
export const SIZE_TOLERANCE = 5;

export const fitsHeight = (product: Pick<Product, 'sizes'>, height: number) =>
  product.sizes.some(s => Math.abs(s - height) <= SIZE_TOLERANCE);

/** Размер вещи, который лучше всего подходит под рост, или null, если ничего не подходит. */
export function sizeForHeight(product: Pick<Product, 'sizes'>, height: number): number | null {
  let best: number | null = null;
  for (const s of product.sizes) {
    const d = Math.abs(s - height);
    if (d <= SIZE_TOLERANCE && (best === null || d < Math.abs(best - height))) best = s;
  }
  return best;
}

export const nearestHeight = (v: number) =>
  HEIGHTS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

const AGES: Record<Locale, string[]> = {
  ru: ['до 2 месяцев', '2–3 месяца', '4–5 месяцев', '6–8 месяцев', '9–12 месяцев', '1–1,5 года', '2 года', '3 года', '4 года', '5 лет', '6 лет', '7 лет', '8 лет', '9 лет', '10 лет', '11 лет', '12 лет', '13 лет', '14 лет'],
  uz: ['2 oygacha', '2–3 oy', '4–5 oy', '6–8 oy', '9–12 oy', '1–1,5 yosh', '2 yosh', '3 yosh', '4 yosh', '5 yosh', '6 yosh', '7 yosh', '8 yosh', '9 yosh', '10 yosh', '11 yosh', '12 yosh', '13 yosh', '14 yosh'],
  en: ['up to 2 months', '2–3 months', '4–5 months', '6–8 months', '9–12 months', '1–1.5 years', '2 years', '3 years', '4 years', '5 years', '6 years', '7 years', '8 years', '9 years', '10 years', '11 years', '12 years', '13 years', '14 years'],
};

/** Примерный возраст для роста: «5 лет» для 110 см. */
export function ageFor(height: number, locale: string): string {
  const list = AGES[(locale as Locale) in AGES ? (locale as Locale) : 'ru'];
  return list[HEIGHTS.indexOf(nearestHeight(height))];
}

/** 320000 → «320 000». Пробел неразрывный, чтобы цена не переносилась. */
export const formatPrice = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0');

/** Пастельный фон карточки, стабильный для одной и той же вещи. */
export const tintOf = (id: number) => `kc-t${(id % 4) + 1}`;

export type Season = 'winter' | 'navruz' | 'base';

/** Зимой снег, в марте лепестки к Наврузу, в остальное время без частиц. Время Самарканда, UTC+5. */
export function seasonOf(d = new Date()): Season {
  const m = new Date(d.getTime() + 5 * 3600 * 1000).getUTCMonth();
  if (m === 11 || m <= 1) return 'winter';
  if (m === 2) return 'navruz';
  return 'base';
}
