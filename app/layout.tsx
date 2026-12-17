import { Geist_Mono, Onest } from 'next/font/google';
import './globals.css';
import './store.css';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { SITE, STORE, og } from '@/lib/seo';
import type { AppLocale } from '@/i18n/routing';
import { NextIntlClientProvider } from 'next-intl';
import { getServerSession } from 'next-auth';
import SessionProvider from '@/components/custom/SessionProvider';
import Script from 'next/script';
import { CartProvider } from '@/contexts/CartContext';
import { Toaster } from '@/components/ui/sonner';
import LayoutWrapper from '@/components/custom/LayoutWrapper';
import { FavoritesProvider } from '@/contexts/FavoritesContext';
import StoreProvider from '@/components/store/StoreProvider';

// Один шрифт на всё: Onest. Спокойный гротеск с кириллицей, по духу близкий к San Francisco.
const body = Onest({
  variable: '--font-body',
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'Seo' });
  return {
    metadataBase: new URL(SITE),
    title: { default: t('homeTitle'), template: '%s · Kids City' },
    description: t('homeDesc'),
    applicationName: 'Kids City',
    openGraph: og(locale, '/', t('homeTitle'), t('homeDesc'), { url: SITE + STORE.og, alt: t('ogAlt') }),
    twitter: { card: 'summary_large_image' },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    verification: { google: '0p3dzVZBftt1SfcmFS_eusWN86qGivUV6xhcrVR_x6s' },
    icons: { icon: '/favicon.ico', apple: '/logo.png' },
    formatDetection: { telephone: true },
    // Местоположение магазина: учитывают Яндекс и Bing
    other: {
      'geo.region': 'UZ-SA',
      'geo.placename': STORE.city[(locale as AppLocale) in STORE.city ? (locale as AppLocale) : 'ru'],
      'geo.position': `${STORE.lat};${STORE.lng}`,
      ICBM: `${STORE.lat}, ${STORE.lng}`,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const session = await getServerSession();
  return (
    <html lang={locale} className={`${body.variable} ${geistMono.variable}`}>
      <head>
        <meta name="theme-color" content="#fbfaf7" />

        {/* Yandex.Metrika */}
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`
            (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
            m[i].l=1*new Date();
            for (var j = 0; j < document.scripts.length; j++) {
              if (document.scripts[j].src === r) { return; }
            }
            k=e.createElement(t),a=e.getElementsByTagName(t)[0],
            k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

            ym(101778849, "init", {
              clickmap:true,
              trackLinks:true,
              accurateTrackBounce:true,
              webvisor:true
            });
          `}
        </Script>
      </head>
      <body className="antialiased">
        {/* Yandex.Metrika noscript fallback */}
        <noscript>
          <div>
            <img
              src="https://mc.yandex.ru/watch/101778849"
              style={{ position: 'absolute', left: '-9999px' }}
              alt=""
            />
          </div>
        </noscript>

        <SessionProvider session={session}>
          <NextIntlClientProvider locale={locale}>
            <CartProvider>
              <FavoritesProvider>
                <StoreProvider>
                  <LayoutWrapper>
                    {children}
                    <Toaster position="top-center" />
                  </LayoutWrapper>
                </StoreProvider>
              </FavoritesProvider>
            </CartProvider>
          </NextIntlClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
