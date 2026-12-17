import { getProducts } from '@/lib/catalog';
import { routing } from '@/i18n/routing';
import { abs, LANG_TAG } from '@/lib/seo';

const esc = (s: string) => s.replace(/&/g, '&amp;');

/** Карта сайта: каждая страница на трёх языках, с hreflang-связями между версиями. */
export async function GET() {
  const products = await getProducts().catch(() => []);
  const pages = [
    { path: '/', priority: '1.0' },
    { path: '/catalogue', priority: '0.9' },
    { path: '/catalogue?gender=girl', priority: '0.9' },
    { path: '/catalogue?gender=boy', priority: '0.9' },
    { path: '/size-guide', priority: '0.6' },
    ...products.map(p => ({ path: `/products/${p.id}`, priority: '0.8' })),
  ];

  const urls = pages.flatMap(p => {
    const links = [
      ...routing.locales.map(l => `    <xhtml:link rel="alternate" hreflang="${LANG_TAG[l]}" href="${esc(abs(l, p.path))}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(abs(routing.defaultLocale, p.path))}"/>`,
    ].join('\n');
    return routing.locales.map(
      l => `  <url>
    <loc>${esc(abs(l, p.path))}</loc>
${links}
    <changefreq>weekly</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
    );
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
