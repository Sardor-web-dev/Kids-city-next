import { ageFor, fitsHeight, nearestHeight, seasonOf, sizeForHeight, toProduct } from '@/lib/store';
import { readStored } from '@/contexts/CartContext';

const jacket = toProduct({
  id: 13,
  name: 'Зимняя куртка ',
  description: 'С мехом ',
  Image: 'https://utfs.io/f/x',
  gender: 'girl',
  price: 480000,
  size: ['130', '95', '100', '110', '120', '110', 'abc'],
});

describe('витрина: размеры и рост', () => {
  it('приводит товар из базы к виду витрины', () => {
    expect(jacket.name).toBe('Зимняя куртка');
    expect(jacket.sizes).toEqual([95, 100, 110, 120, 130]);
    expect(toProduct({ ...jacket, Image: '', size: [], gender: 'boy' } as never).gender).toBe('boy');
  });

  it('вещь подходит, если размер отличается от роста не больше чем на 5 см', () => {
    expect(fitsHeight(jacket, 98)).toBe(true);
    expect(fitsHeight(jacket, 116)).toBe(true);
    expect(fitsHeight(jacket, 140)).toBe(false);
    expect(fitsHeight(jacket, 86)).toBe(false);
  });

  it('подбирает ближайший размер под рост', () => {
    expect(sizeForHeight(jacket, 110)).toBe(110);
    expect(sizeForHeight(jacket, 104)).toBe(100);
    expect(sizeForHeight(jacket, 128)).toBe(130);
    expect(sizeForHeight(jacket, 152)).toBeNull();
  });

  it('знает примерный возраст на трёх языках', () => {
    expect(nearestHeight(95)).toBe(92);
    expect(ageFor(110, 'ru')).toBe('5 лет');
    expect(ageFor(110, 'uz')).toBe('5 yosh');
    expect(ageFor(110, 'en')).toBe('5 years');
    expect(ageFor(56, 'xx')).toBe('до 2 месяцев');
  });

  it('снег зимой по времени Самарканда, лепестки в марте', () => {
    expect(seasonOf(new Date('2026-12-17T10:00:00Z'))).toBe('winter');
    expect(seasonOf(new Date('2026-02-28T20:00:00Z'))).toBe('navruz');
    expect(seasonOf(new Date('2026-07-01T00:00:00Z'))).toBe('base');
  });
});

describe('корзина в браузере', () => {
  it('читает старый формат сайта и разделяет размеры', () => {
    const old = JSON.stringify([
      { id: 5, name: 'Двойка', Image: '/a.jpg', price: 310000, quantity: 1, gender: 'girl', selectedSize: '110' },
      { id: 5, name: 'Двойка', Image: '/a.jpg', price: 310000, quantity: 2, gender: 'girl', selectedSize: '120' },
      { id: 5, name: 'Двойка', Image: '/a.jpg', price: 310000, quantity: 1, gender: 'girl', selectedSize: '110' },
      { id: 'x', selectedSize: '110' },
      { id: 7, quantity: 1 },
    ]);
    const lines = readStored(old);
    expect(lines.map(l => [l.key, l.quantity])).toEqual([
      ['5:110', 2],
      ['5:120', 2],
    ]);
    expect(lines[0].image).toBe('/a.jpg');
  });

  it('не падает на мусоре', () => {
    expect(readStored('not json')).toEqual([]);
    expect(readStored(null)).toEqual([]);
    expect(readStored('{"a":1}')).toEqual([]);
  });
});
