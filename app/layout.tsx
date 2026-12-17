import { Geist_Mono, M_PLUS_Rounded_1c, Rubik } from 'next/font/google';
import './globals.css';
import './store.css';
import { getLocale } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { getServerSession } from 'next-auth';
import SessionProvider from '@/components/custom/SessionProvider';
import Script from 'next/script';
import { CartProvider } from '@/contexts/CartContext';
import { Toaster } from '@/components/ui/sonner';
import LayoutWrapper from '@/components/custom/LayoutWrapper';
import { FavoritesProvider } from '@/contexts/FavoritesContext';
import StoreProvider from '@/components/store/StoreProvider';
import { seasonOf } from '@/lib/store';

// Заголовки: округлый жирный шрифт, как буквы на логотипе. Текст: Rubik.
const display = M_PLUS_Rounded_1c({
  variable: '--font-display',
  subsets: ['latin', 'cyrillic'],
  weight: ['800', '900'],
  display: 'swap',
  // В шрифте сотни кусков с японскими знаками. Без preload браузер качает
  // только нужные (латиница и кириллица), а не 1,5 МБ на каждой странице.
  preload: false,
});

const body = Rubik({
  variable: '--font-body',
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export async function generateMetadata() {
  const ogImage = `https://kidscity.uz/logo.png`;

  return {
    metadataBase: new URL('https://www.kidscity.uz'),
    title: 'Kids City',
    description: 'Лучший магазин детской одежды в Самарканде',
    ogImage: ogImage,
    keywords:
      'детская одежда Самарканд, детская мода, вещи для девочек, мальчиков, магазин детской одежды, kids city, детские платья, костюмы, одежда 0-10 лет',
    openGraph: {
      title: 'Детская одежда в Самарканде — Kids City',
      description:
        'Качественная детская одежда для девочек и мальчиков. Быстрая доставка по Самарканду.',
      type: 'website',
      siteName: 'Kids City',
      url: 'https://www.kidscity.uz',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: 'Kids City logo',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Лучшая детская одежда в Самарканде - Kids City',
      description: 'Магазин детской одежды в Самарканде. Модные вещи для мальчиков и девочек.',
      site: '@kidscity',
      images: [ogImage],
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
    <html lang={locale} className={`${display.variable} ${body.variable} ${geistMono.variable}`}>
      <head>
        <link rel="icon" href="https://www.kidscity.uz/favicon.ico" />
        <meta name="theme-color" content="#2440e0" />
        {/* Google Search console */}
        <meta
          name="google-site-verification"
          content="0p3dzVZBftt1SfcmFS_eusWN86qGivUV6xhcrVR_x6s"
        />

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
                  <LayoutWrapper season={seasonOf()}>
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
