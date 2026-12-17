import { getTranslations } from 'next-intl/server';
import Reveal from './Reveal';

/** Частые вопросы. Тексты прежние, из раздела FAQ переводов. */
export default async function Faq() {
  const t = await getTranslations('FAQ');
  const s = await getTranslations('Store');
  const items = (['item1', 'item2', 'item3', 'item4', 'item5'] as const).map(k => ({
    q: t(`${k}.title`),
    a: t(`${k}.content`),
  }));
  return (
    <section className="kc kc-sec" id="faq">
      <div className="kc-w">
        <Reveal className="kc-hdr">
          <h2 className="kc-h2">{s('faqTitle')}</h2>
        </Reveal>
        <div className="kc-faq">
          {items.map((it, i) => (
            <Reveal key={i} delay={i * 0.04}>
              <details>
                <summary>
                  {it.q}
                  <i aria-hidden="true">+</i>
                </summary>
                <p>{it.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
