import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';

/** Простая страница-заглушка: большая цифра или слово, заголовок, текст и кнопка в магазин. */
export default async function StatusPage({ big, title, text }: { big?: string; title: string; text: string }) {
  const t = await getTranslations('Store');
  return (
    <div className="kc kc-center">
      <div>
        {big && <div className="kc-big-n">{big}</div>}
        <h1 className="kc-h2" style={{ fontSize: 'clamp(34px,4.6vw,60px)' }}>
          {title}
        </h1>
        <p style={{ fontSize: 18 }}>{text}</p>
        <div className="kc-row" style={{ justifyContent: 'center' }}>
          <Link href="/" className="kc-btn">
            {t('toShop')}
          </Link>
          <a href="tel:+998973970034" className="kc-btn ice">
            +998 97 397 00 34
          </a>
        </div>
      </div>
    </div>
  );
}
