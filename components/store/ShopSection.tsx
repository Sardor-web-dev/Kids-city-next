'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Reveal from './Reveal';

const MAP =
  'https://yandex.uz/map-widget/v1/?display-text=kids%20city&ll=66.964099%2C39.661719&mode=search&oid=157073967785&ol=biz&sll=66.964099%2C39.661719&text=kids%20city&z=17';
const ROUTE = 'https://yandex.uz/maps/?rtext=~39.661719%2C66.964099&rtt=auto';

/** «Приходите примерить»: фото зала раскрывается при прокрутке, рядом контакты и карта. */
export default function ShopSection() {
  const t = useTranslations('Store');
  const pho = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: pho, offset: ['start end', 'start start'] });
  const inset = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const clipPath = useTransform([inset, radius], ([i, r]) => `inset(0 ${i}% round ${r}px)`);
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '0%']);

  return (
    <section className="kc kc-shop" id="shop">
      <motion.div ref={pho} className="pho" style={reduce ? undefined : { clipPath }}>
        <motion.img src="/store/shop.webp" alt={t('shopPhotoAlt')} loading="lazy" style={reduce ? undefined : { y }} />
      </motion.div>
      <div className="kc-w cols">
        <div style={{ display: 'grid', gap: 26 }}>
          <Reveal as="h2" className="kc-h2">
            {t('shopTitle')}
          </Reveal>
          <Reveal as="p" delay={0.05}>
            {t('shopText')}
          </Reveal>
        </div>
        <Reveal className="ct" delay={0.1}>
          <a href="tel:+998973970034">
            <span>{t('phoneL')}</span>
            <b>+998 97 397 00 34</b>
          </a>
          <a href={ROUTE} target="_blank" rel="noopener noreferrer">
            <span>{t('addressL')}</span>
            <b>{t('addressV')}</b>
          </a>
          <a href="https://www.instagram.com/kids_city_sam" target="_blank" rel="noopener noreferrer">
            <span>Instagram</span>
            <b>@kids_city_sam</b>
          </a>
          <a href="https://t.me/kids_city_sam" target="_blank" rel="noopener noreferrer">
            <span>Telegram</span>
            <b>@kids_city_sam</b>
          </a>
          <div>
            <span>{t('deliveryL')}</span>
            <b>{t('deliveryV')}</b>
          </div>
          <div>
            <span>{t('paymentL')}</span>
            <b>{t('paymentV')}</b>
          </div>
        </Reveal>
      </div>
      <div className="kc-w" style={{ paddingBottom: 'clamp(50px,7vw,110px)', display: 'grid', gap: 18 }}>
        <Reveal className="kc-map">
          <iframe src={MAP} title={t('mapTitle')} loading="lazy" allowFullScreen />
        </Reveal>
        <a className="kc-btn y" href={ROUTE} target="_blank" rel="noopener noreferrer" style={{ justifySelf: 'start' }}>
          {t('route')}
        </a>
      </div>
    </section>
  );
}
