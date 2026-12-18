import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { toProduct, type Product } from '@/lib/store';

/**
 * Единственное место, где витрина читает товары.
 * Сейчас это таблица Cloth сайта. После переноса склада из 1С сюда же
 * подключим товары и остатки из CRM (схема crm), остальной код менять не придётся.
 */

const select = { id: true, name: true, description: true, Image: true, gender: true, price: true, size: true };

/**
 * Все товары, новые первыми. Кэш на час: правки товаров через админку сразу
 * сбрасывают его через revalidateTag('products'), а таймер нужен только на случай
 * правок мимо API. С кэшем на минуту витрина будила базу Neon круглые сутки.
 */
export const getProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const rows = await prisma.cloth.findMany({ select, orderBy: { id: 'desc' } });
    return rows.map(toProduct);
  },
  ['store-products'],
  { revalidate: 3600, tags: ['products'] },
);

export async function getProduct(id: number): Promise<Product | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  const list = await getProducts();
  const hit = list.find(p => p.id === id);
  if (hit) return hit;
  // Товар могли добавить только что, кэш ещё не обновился
  const row = await prisma.cloth.findUnique({ where: { id }, select });
  return row ? toProduct(row) : null;
}
