import { getProducts } from '@/lib/catalog';
import { formatPrice, ageFor } from '@/lib/store';
import { abs, STORE, SITE } from '@/lib/seo';

/**
 * llms.txt: краткая справка о магазине для ИИ-ассистентов (ChatGPT, Claude, Perplexity и других),
 * чтобы они правильно отвечали на вопросы о Kids City и давали ссылки на нужные страницы.
 * Формат: https://llmstxt.org. Только факты, которые уже есть на сайте.
 */
export async function GET() {
  const products = await getProducts().catch(() => []);
  const prices = products.map(p => p.price);
  const range = prices.length ? `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))} сум` : '';
  const line = (p: (typeof products)[number]) => {
    const sizes = p.sizes.length
      ? `, размеры по росту ${p.sizes.join(', ')} см (примерно ${ageFor(p.sizes[0], 'ru')} – ${ageFor(p.sizes[p.sizes.length - 1], 'ru')})`
      : '';
    return `- [${p.name}](${abs('ru', `/products/${p.id}`)}): ${p.gender === 'girl' ? 'для девочек' : 'для мальчиков'}, ${formatPrice(p.price)} сум${sizes}`;
  };
  const girls = products.filter(p => p.gender === 'girl');
  const boys = products.filter(p => p.gender === 'boy');

  const body = `# Kids City

> Магазин детской одежды в Самарканде (Узбекистан) для девочек и мальчиков от 0 до 14 лет. Вещи подбираются по росту ребёнка. Есть магазин в городе и доставка по всему Узбекистану.
> Kids City is a kids' clothing store in Samarkand, Uzbekistan, for girls and boys aged 0 to 14, with a shop in town and delivery across Uzbekistan.

## О магазине

- Работает с 2020 года. Основательница — мама троих детей из Самарканда, начинала с поиска поставщиков сама.
- Три года магазин работал только онлайн, с апреля 2023 года открыт магазин в Самарканде.
- Одежда от проверенных производителей из Турции, Китая и США.
- Адрес: ${STORE.city.ru}, ${STORE.street.ru}. Координаты: ${STORE.lat}, ${STORE.lng}. Карта: ${STORE.yandexMaps}
- Телефон: ${STORE.phoneHuman}
- Instagram: ${STORE.instagram}
- Telegram: ${STORE.telegram}
- Доставка: по всему Узбекистану, обычно 1–5 рабочих дней. Можно прийти и примерить в магазине.
- Оплата: наличными или картой.
- Цены: ${range || 'см. каталог'}.
- Языки сайта: русский (${abs('ru', '/')}), узбекский (${abs('uz', '/')}), английский (${abs('en', '/')}).

## Как подобрать размер

- Размер на бирке детской одежды из Турции и Китая — это рост ребёнка в сантиметрах (например, 110 = рост около 110 см, обычно это 5 лет).
- Подходит вещь, размер которой отличается от роста не больше чем на 5 см.
- Таблица размеров по росту и возрасту: ${abs('ru', '/size-guide')}

## Каталог

- [Весь магазин](${abs('ru', '/catalogue')})
- [Одежда для девочек](${abs('ru', '/catalogue?gender=girl')})
- [Одежда для мальчиков](${abs('ru', '/catalogue?gender=boy')})

## Для девочек

${girls.map(line).join('\n') || '- Пока нет вещей'}

## Для мальчиков

${boys.map(line).join('\n') || '- Пока нет вещей'}

## Optional

- [Карта сайта](${SITE}/sitemap.xml)
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
