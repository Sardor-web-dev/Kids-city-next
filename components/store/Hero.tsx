'use client';

import { useCallback, useEffect, useMemo, useRef, useState, KeyboardEvent, PointerEvent } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { HEIGHTS, MAX_HEIGHT, MIN_HEIGHT, ageFor, fitsHeight, nearestHeight, type Gender, type Product } from '@/lib/store';
import { kickAll, kickNear, softMotion } from './motion';
import { useShopper } from './StoreProvider';
import HangItem from './HangItem';
import Segmented from './Segmented';

const TICKS = Array.from({ length: 121 }, (_, i) => 50 + i);

/** Заголовок в два тона, как у Apple: вопрос чёрным, ответ серым. Слова проявляются из размытия. */
function Title({ main, sub }: { main: string; sub: string }) {
  let n = 0;
  const words = (s: string) =>
    s.split(/\s+/).map((w, i) => (
      <span key={i} className="wd" style={{ '--i': n++ } as React.CSSProperties}>
        {w}{' '}
      </span>
    ));
  return (
    <h2 className="kc-ht" aria-label={`${main} ${sub}`}>
      <span className="a" aria-hidden="true">
        {words(main)}
      </span>
      <span className="b" aria-hidden="true">
        {words(sub)}
      </span>
    </h2>
  );
}

export default function Hero({ products }: { products: Product[] }) {
  const t = useTranslations('Store');
  const locale = useLocale();
  const reduce = useReducedMotion();
  const { height, setHeight, gender, setGender, setHeightOn, setFilterGender, openProduct } = useShopper();

  const hero = useRef<HTMLElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const live = useRef(height);
  const heightRef = useRef(height);
  const pc = useRef(14);
  const anim = useRef(0);
  const drag = useRef({ on: false, moved: 0, x0: 0, v0: 0, lx: 0, lt: 0, sp: 0 });
  const [ready, setReady] = useState(false);

  heightRef.current = height;

  // Пока листают вниз, заголовок чуть уезжает и гаснет: сцена уступает место следующему блоку
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const titleO = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const moveTape = useCallback(() => {
    if (run.current) run.current.style.transform = `translateX(${-live.current * pc.current}px)`;
  }, []);

  const tapeTo = useCallback(
    (v: number) => {
      cancelAnimationFrame(anim.current);
      const from = live.current;
      const t0 = performance.now();
      const d = softMotion() ? 640 : 1;
      const f = (now: number) => {
        const k = Math.min(1, (now - t0) / d);
        live.current = from + (v - from) * (1 - Math.pow(1 - k, 4));
        moveTape();
        if (k < 1) anim.current = requestAnimationFrame(f);
      };
      anim.current = requestAnimationFrame(f);
    },
    [moveTape],
  );

  // Шаг ленты подстраивается под её ширину: видно примерно 40 сантиметров
  useEffect(() => {
    const size = () => {
      const w = tape.current?.clientWidth ?? 600;
      pc.current = Math.max(10, Math.min(18, w / 40));
      tape.current?.style.setProperty('--pc', `${pc.current}px`);
      moveTape();
    };
    size();
    setReady(true);
    const ro = new ResizeObserver(size);
    if (tape.current) ro.observe(tape.current);
    return () => ro.disconnect();
  }, [moveTape]);

  useEffect(() => {
    if (!drag.current.on) tapeTo(height);
  }, [height, tapeTo]);

  const pick = (v: number) => {
    const s = nearestHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, v)));
    if (s !== heightRef.current) kickAll(4);
    setHeight(s);
    tapeTo(s);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(anim.current);
    drag.current = { on: true, moved: 0, x0: e.clientX, v0: live.current, lx: e.clientX, lt: performance.now(), sp: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add('drag');
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on) return;
    const now = performance.now();
    const dx = e.clientX - d.lx;
    d.sp = 0.7 * d.sp + (0.3 * dx) / Math.max(1, now - d.lt);
    d.moved += Math.abs(dx);
    d.lx = e.clientX;
    d.lt = now;
    live.current = Math.max(MIN_HEIGHT - 4, Math.min(MAX_HEIGHT + 4, d.v0 - (e.clientX - d.x0) / pc.current));
    moveTape();
    kickAll(-d.sp * 1.6);
    const s = nearestHeight(live.current);
    if (s !== heightRef.current) setHeight(s);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    e.currentTarget.classList.remove('drag');
    if (d.moved < 6) {
      const r = e.currentTarget.getBoundingClientRect();
      pick(live.current + (e.clientX - r.left - r.width / 2) / pc.current);
    } else {
      pick(live.current - (d.sp * 150) / pc.current);
    }
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = HEIGHTS.indexOf(heightRef.current);
    pick(HEIGHTS[Math.max(0, Math.min(HEIGHTS.length - 1, i + step))]);
  };

  // Курсор над сценой работает как лёгкий ветер
  const wind = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || drag.current.on) return;
    kickNear(e.clientX, e.movementX * 0.32);
  };

  const ofGender = useMemo(() => products.filter(p => p.gender === gender), [products, gender]);
  const fitting = useMemo(() => ofGender.filter(p => fitsHeight(p, height)), [ofGender, height]);
  const empty = fitting.length === 0;
  const hanging = (empty ? ofGender.slice(0, 3) : fitting.slice(0, 5)).filter(Boolean);
  const age = ageFor(height, locale);

  const show = () => {
    setFilterGender(gender);
    setHeightOn(!empty);
    document.getElementById('catalog')?.scrollIntoView({ behavior: softMotion() ? 'smooth' : 'auto', block: 'start' });
  };

  const options: [Gender, string][] = [
    ['girl', t('forGirl')],
    ['boy', t('forBoy')],
  ];

  return (
    <section ref={hero} className="kc kc-hero" id="top" onPointerMove={wind}>
      <motion.div className="kc-w top" style={reduce ? undefined : { y: titleY, opacity: titleO }}>
        <h1 className="kc-eyebrow">{t('heroEyebrow')}</h1>
        <Title key={gender + locale} main={gender === 'girl' ? t('heroGirl') : t('heroBoy')} sub={t('heroSub')} />
        <Segmented id="sex" value={gender} options={options} onChange={setGender} label={t('forWhom')} />
      </motion.div>

      <div className="kc-stage" data-empty={empty || undefined}>
        <div className="kc-rod" />
        <div className="kc-hangs" key={hanging.map(p => p.id).join()}>
          {hanging.map((p, i) => (
            <HangItem key={p.id} product={p} index={i} onOpen={openProduct} startKick={i % 2 ? 1.6 : -1.6} />
          ))}
        </div>
      </div>

      <div className="kc-w">
        <div className="kc-meas" style={{ visibility: ready ? undefined : 'hidden' }}>
          <div className="say" aria-hidden="true">
            <b className="kc-num">{t('heightIs', { cm: height })}</b>
            <span>{t('usually', { age })}</span>
          </div>
          <div
            ref={tape}
            className="kc-tape"
            tabIndex={0}
            role="slider"
            aria-label={t('tapeLabel')}
            aria-valuemin={MIN_HEIGHT}
            aria-valuemax={MAX_HEIGHT}
            aria-valuenow={height}
            aria-valuetext={t('tapeValue', { cm: height, age })}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
          >
            <div ref={run} className="run">
              {TICKS.map(v => {
                const major = HEIGHTS.includes(v);
                return (
                  <span key={v}>
                    <i className={`tk ${major ? 'l' : v % 2 ? '' : 'm'}`} style={{ left: `calc(${v} * var(--pc, 14px))` }} />
                    {major && (
                      <span className={`nm ${v === height ? 'on' : ''}`} style={{ left: `calc(${v} * var(--pc, 14px))` }}>
                        {v}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
            <span className="pin" />
          </div>
          <button type="button" className="kc-btn go" onClick={show}>
            {empty ? t('showAll') : t('showCount', { count: fitting.length })}
          </button>
        </div>
        <p className="kc-hint">{t('heroLead')}</p>
      </div>
    </section>
  );
}
