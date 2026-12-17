import { parseRequestedItems, priceItems } from '@/lib/orderItems';

const catalog = [
  { id: 1, name: 'Куртка', Image: 'a.jpg', price: 300000, size: ['110', '116'] },
  { id: 2, name: 'Шапка', Image: 'b.jpg', price: 50000, size: [] },
];

describe('parseRequestedItems', () => {
  it('keeps only id, quantity and size', () => {
    expect(
      parseRequestedItems([{ id: 1, quantity: 2, selectedSize: '110', price: 1, name: 'x' }]),
    ).toEqual([{ id: 1, quantity: 2, selectedSize: '110' }]);
  });

  it('rejects empty carts and bad quantities', () => {
    expect(parseRequestedItems([])).toBeNull();
    expect(parseRequestedItems('nope')).toBeNull();
    expect(parseRequestedItems([{ id: 1, quantity: 0, selectedSize: '110' }])).toBeNull();
    expect(parseRequestedItems([{ id: 1, quantity: -3, selectedSize: '110' }])).toBeNull();
    expect(parseRequestedItems([{ id: 1, quantity: 1.5, selectedSize: '110' }])).toBeNull();
    expect(parseRequestedItems([{ id: 1, quantity: 1 }])).toBeNull();
  });
});

describe('priceItems', () => {
  it('uses prices from the catalog, not from the request', () => {
    const result = priceItems(
      [
        { id: 1, quantity: 2, selectedSize: '116' },
        { id: 2, quantity: 1, selectedSize: '52' },
      ],
      catalog,
    );
    expect(result).toEqual({
      total: 650000,
      items: [
        { id: 1, quantity: 2, selectedSize: '116', name: 'Куртка', Image: 'a.jpg', price: 300000 },
        { id: 2, quantity: 1, selectedSize: '52', name: 'Шапка', Image: 'b.jpg', price: 50000 },
      ],
    });
  });

  it('fails for unknown products and missing sizes', () => {
    expect(priceItems([{ id: 9, quantity: 1, selectedSize: '110' }], catalog)).toHaveProperty(
      'error',
    );
    expect(priceItems([{ id: 1, quantity: 1, selectedSize: '140' }], catalog)).toHaveProperty(
      'error',
    );
  });
});
