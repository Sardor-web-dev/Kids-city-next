// next-intl поставляется как ESM; для этих проверок хватает самой конфигурации
jest.mock('next-intl/routing', () => ({ defineRouting: <T,>(c: T) => c }));

import { localePath, stripLocale } from '@/i18n/routing';
import { abs, alternates, ldJson } from '@/lib/seo';

describe('адреса на трёх языках', () => {
  it('русский без приставки, узбекский и английский с приставкой', () => {
    expect(localePath('ru', '/catalogue')).toBe('/catalogue');
    expect(localePath('uz', '/catalogue?gender=girl')).toBe('/uz/catalogue?gender=girl');
    expect(localePath('en', '/')).toBe('/en');
    expect(localePath('xx', '/products/1')).toBe('/products/1');
  });

  it('убирает приставку языка', () => {
    expect(stripLocale('/uz/products/5')).toBe('/products/5');
    expect(stripLocale('/en')).toBe('/');
    expect(stripLocale('/uzbek')).toBe('/uzbek');
    expect(stripLocale('/cart')).toBe('/cart');
  });

  it('canonical и hreflang указывают на все версии страницы', () => {
    const a = alternates('uz', '/products/7')!;
    expect(a.canonical).toBe('https://www.kidscity.uz/uz/products/7');
    expect(a.languages).toEqual({
      'ru-UZ': 'https://www.kidscity.uz/products/7',
      'uz-UZ': 'https://www.kidscity.uz/uz/products/7',
      en: 'https://www.kidscity.uz/en/products/7',
      'x-default': 'https://www.kidscity.uz/products/7',
    });
    expect(abs('ru', '/')).toBe('https://www.kidscity.uz/');
  });

  it('разметка не может закрыть тег script', () => {
    expect(ldJson([{ name: '</script><b>' }])).not.toContain('</script>');
  });
});
