import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/catalog';

export async function GET() {
  const baseUrl = 'https://www.kidscity.uz';
  const products = await getProducts().catch(() => []);

  // Только страницы, которые стоит показывать в поиске: главная, каталог и каждая вещь
  const pages = [
    { path: '', priority: '1.0' },
    { path: '/catalogue', priority: '0.9' },
    { path: '/catalogue?gender=girl', priority: '0.8' },
    { path: '/catalogue?gender=boy', priority: '0.8' },
    ...products.map(p => ({ path: `/products/${p.id}`, priority: '0.7' })),
  ];

  const urls = pages
    .map(
      p => `
  <url>
    <loc>${baseUrl}${p.path.replace(/&/g, '&amp;')}</loc>
    <changefreq>weekly</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
    )
    .join('');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`;

  return new NextResponse(sitemap, {
    headers: { 'Content-Type': 'application/xml' },
  });
}
