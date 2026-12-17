export type RequestedItem = {
  id: number;
  quantity: number;
  selectedSize: string;
};

export type CatalogCloth = {
  id: number;
  name: string;
  Image: string;
  price: number;
  size: string[];
};

export type PricedItem = RequestedItem & {
  name: string;
  Image: string;
  price: number;
};

const MAX_QUANTITY = 50;

/** Разбирает корзину из запроса. Берём только id, количество и размер, всё остальное игнорируем. */
export function parseRequestedItems(raw: unknown): RequestedItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 100) return null;

  const items: RequestedItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') return null;
    const { id, quantity, selectedSize } = entry as Record<string, unknown>;
    const numId = Number(id);
    const numQty = Number(quantity);
    if (!Number.isInteger(numId) || numId <= 0) return null;
    if (!Number.isInteger(numQty) || numQty < 1 || numQty > MAX_QUANTITY) return null;
    if (typeof selectedSize !== 'string' || selectedSize.length === 0) return null;
    items.push({ id: numId, quantity: numQty, selectedSize });
  }
  return items;
}

/**
 * Подставляет цены, названия и фото из базы и считает сумму.
 * Возвращает ошибку, если товара нет или такого размера у него нет.
 */
export function priceItems(
  requested: RequestedItem[],
  catalog: CatalogCloth[],
): { items: PricedItem[]; total: number } | { error: string } {
  const byId = new Map(catalog.map(c => [c.id, c]));
  const items: PricedItem[] = [];

  for (const item of requested) {
    const cloth = byId.get(item.id);
    if (!cloth) return { error: `Товар ${item.id} не найден` };
    if (cloth.size.length > 0 && !cloth.size.includes(item.selectedSize)) {
      return { error: `У товара «${cloth.name}» нет размера ${item.selectedSize}` };
    }
    items.push({ ...item, name: cloth.name, Image: cloth.Image, price: cloth.price });
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { items, total };
}
