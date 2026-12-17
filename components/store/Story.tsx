'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useTranslations } from 'next-intl';

function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="sw">
      {w}{' '}
    </motion.span>
  );
}

/** История магазина. Слова проявляются по мере прокрутки, как на страницах Apple. */
export default function Story() {
  const t = useTranslations('Store');
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.82', 'end 0.42'] });
  const words = t('storyText').split(/\s+/);

  return (
    <section className="kc kc-sec kc-story" aria-labelledby="kc-story-h">
      <div className="kc-w">
        <p className="kc-eyebrow" id="kc-story-h">
          {t('storyEyebrow')}
        </p>
        <p ref={ref} className="txt" aria-label={t('storyText')}>
          {reduce ? (
            t('storyText')
          ) : (
            <span aria-hidden="true">
              {words.map((w, i) => (
                <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />
              ))}
            </span>
          )}
        </p>
        <div className="facts">
          <div>
            <b className="kc-num">2020</b>
            <span>{t('factStart')}</span>
          </div>
          <div>
            <b className="kc-num">0–14</b>
            <span>{t('factAges')}</span>
          </div>
          <div>
            <b>{t('factMadeV')}</b>
            <span>{t('factMade')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
