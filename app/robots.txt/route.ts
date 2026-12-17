import { SITE } from '@/lib/seo';

/**
 * Поисковики и ИИ-ассистенты (ChatGPT, Claude, Perplexity, Gemini и другие) могут читать витрину,
 * чтобы рекомендовать магазин и отвечать на вопросы о нём. Закрыты только админка и API.
 * Личные страницы (корзина, профиль, избранное) помечены noindex заголовком X-Robots-Tag.
 */
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'YandexBot',
  'DuckAssistBot',
  'Amazonbot',
  'MistralAI-User',
];

const rules = ['Allow: /', 'Disallow: /admin', 'Disallow: /api/'];

export function GET() {
  const groups = [
    ['User-agent: *', ...rules, 'Clean-param: cart&_vercel_share'],
    ...AI_BOTS.map(b => [`User-agent: ${b}`, ...rules]),
  ];
  const body = `${groups.map(g => g.join('\n')).join('\n\n')}\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
