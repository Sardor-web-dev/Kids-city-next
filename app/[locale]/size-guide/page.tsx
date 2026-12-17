import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { abs, alternates, breadcrumbLd, og, sizeRows } from '@/lib/seo';
import JsonLd from '@/components/store/JsonLd';
import Reveal from '@/components/store/Reveal';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Seo' });
  return {
    title: { absolute: t('sizeTitle') },
    description: t('sizeDesc'),
    alternates: alternates(locale, '/size-guide'),
    openGraph: og(locale, '/size-guide', t('sizeTitle'), t('sizeDesc')),
  };
}

/** Таблица размеров: рост ребёнка и примерный возраст. Полезна людям, поиску и ИИ-ассистентам. */
export default async function SizeGuide({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Seo' });
  const rows = sizeRows(locale);
  const faq = [
    { q: t('sizeHowTitle'), a: t('sizeHow') },
    { q: t('sizeBetweenTitle'), a: t('sizeBetween') },
  ];
  return (
    <div className="kc kc-page kc-size">
      <JsonLd
        graph={[
          breadcrumbLd([
            { name: t('breadHome'), url: abs(locale, '/') },
            { name: t('sizeH1'), url: abs(locale, '/size-guide') },
          ]),
          {
            '@type': 'FAQPage',
            mainEntity: faq.map(it => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })),
          },
        ]}
      />
      <div className="kc-w">
        <Reveal className="hd">
          <h1 className="kc-h2">{t('sizeH1')}</h1>
          <p>{t('sizeLead')}</p>
        </Reveal>
        <div className="cols">
          <Reveal className="tbl" delay={0.05}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('sizeHeight')}</th>
                  <th scope="col">{t('sizeAge')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.h}>
                    <th scope="row" className="kc-num">
                      {r.h}
                    </th>
                    <td>{r.age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
          <div className="tips">
            {faq.map((it, i) => (
              <Reveal key={i} delay={0.1 + i * 0.05}>
                <h2>{it.q}</h2>
                <p>{it.a}</p>
              </Reveal>
            ))}
            <Reveal delay={0.2}>
              <Link href="/catalogue" className="kc-btn">
                {t('sizeCta')}
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
