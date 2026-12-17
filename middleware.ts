import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import createIntlMiddleware from 'next-intl/middleware';
import { routing, isLocale, localePath, stripLocale } from './i18n/routing';

const intl = createIntlMiddleware(routing);

/** Страницы, которые не нужны в поиске: личные и служебные. */
const PRIVATE = /^\/(cart|favorites|profile|auth|blocked|unauthorized)(\/|$)/;

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // Админка: только для роли ADMIN, вне языковых адресов
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return NextResponse.redirect(new URL('/auth/signin', req.url));
    if (token.role !== 'ADMIN') return NextResponse.redirect(new URL('/unauthorized', req.url));
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  const bare = stripLocale(pathname);

  // Заблокированный покупатель не попадает в корзину
  if (bare === '/cart' || bare.startsWith('/cart/')) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (token?.isBlocked) return NextResponse.redirect(new URL('/blocked', req.url));
  }

  // Помним выбранный язык: человек выбрал узбекский, зашёл на kidscity.uz/ → ведём на /uz.
  // У поисковых роботов cookie нет, они видят каждую версию по её адресу.
  const chosen = req.cookies.get('locale')?.value;
  if (bare === pathname && req.method === 'GET' && isLocale(chosen) && chosen !== routing.defaultLocale) {
    return NextResponse.redirect(new URL(localePath(chosen, pathname) + search, req.url));
  }

  const res = intl(req);
  if (PRIVATE.test(bare)) res.headers.set('X-Robots-Tag', 'noindex, follow');
  return res;
}

export const config = {
  // Всё, кроме API, файлов Next.js и файлов с расширением (robots.txt, sitemap.xml, llms.txt, картинки)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
