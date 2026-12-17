'use client';

import { useCallback, useEffect, useMemo, useRef, useState, KeyboardEvent, PointerEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { HEIGHTS, MAX_HEIGHT, MIN_HEIGHT, ageFor, fitsHeight, nearestHeight, type Gender, type Product } from '@/lib/store';
import { kickAll, shakeSnow, softMotion, startFlakes, type Season } from './motion';
import { useShopper } from './StoreProvider';
import HangItem from './HangItem';

const TICKS = Array.from({ length: 121 }, (_, i) => 50 + i);
/** Сколько пикселей в одном сантиметре ленты */
const pxPerCm = () => (window.innerWidth < 821 ? 17 : Math.max(22, window.innerWidth / 62));

/** Заголовок по буквам. Последнее слово вытягивается вверх, когда растёт рост на ленте. */
function Title({ text, h1Ref }: { text: string; h1Ref: React.RefObject<HTMLHeadingElement | null> }) {
  const words = text.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : '';
  const head = words.join(' ');
  const letters = (s: string, offset: number) =>
    [...s].map((c, i) => (
      <b key={i} style={{ '--i': i + offset } as React.CSSProperties}>
        {c === ' ' ? '\u00a0' : c}
      </b>
    ));
  return (
    <h1 ref={h1Ref} aria-label={text}>
      <span aria-hidden="true">{letters(head, 0)}</span>
      {last && (
        <span className="gr" aria-hidden="true">
          <em>{letters(last, head.length)}</em>
        </span>
      )}
    </h1>
  );
}

export default function Hero({ products, season }: { products: Product[]; season: Season }) {
  const t = useTranslations('Store');
  const locale = useLocale();
  const { height, setHeight, gender, setGender, setHeightOn, setFilterGender, openProduct } = useShopper();

  const hero = useRef<HTMLElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(height);
  const heightRef = useRef(height);
  const pc = useRef(22);
  const anim = useRef(0);
  const drag = useRef({ on: false, moved: 0, x0: 0, v0: 0, lx: 0, lt: 0, sp: 0 });
  const [ready, setReady] = useState(false);

  heightRef.current = height;

  const moveTape = useCallback(() => {
    if (run.current) run.current.style.transform = `translateX(${-live.current * pc.current}px)`;
    h1.current?.style.setProperty('--g', (0.82 + ((live.current - MIN_HEIGHT) / (MAX_HEIGHT - MIN_HEIGHT)) * 0.5).toFixed(3));
  }, []);

  const tapeTo = useCallback(
    (v: number) => {
      cancelAnimationFrame(anim.current);
      const from = live.current;
      const t0 = performance.now();
      const d = softMotion() ? 620 : 1;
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

  // Размер шага ленты зависит от ширины экрана
  useEffect(() => {
    const size = () => {
      pc.current = pxPerCm();
      tape.current?.style.setProperty('--pc', `${pc.current}px`);
      moveTape();
    };
    size();
    setReady(true);
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, [moveTape]);

  // Рост поменяли не лентой (кнопками каталога или из памяти браузера): доматываем ленту
  useEffect(() => {
    if (!drag.current.on) tapeTo(height);
  }, [height, tapeTo]);

  // Заголовок перерисовали (сменили «Дочке/Сыну» или язык): возвращаем ему высоту по ленте
  useEffect(() => moveTape(), [gender, locale, moveTape]);

  useEffect(() => {
    if (!hero.current || !canvas.current) return;
    return startFlakes(canvas.current, hero.current, season, () => tape.current?.offsetTop ?? 0);
  }, [season]);

  const pick = (v: number) => {
    const s = nearestHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, v)));
    if (s !== heightRef.current) kickAll(5);
    setHeight(s);
    tapeTo(s);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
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
    shakeSnow(Math.abs(dx));
    d.lx = e.clientX;
    d.lt = now;
    live.current = Math.max(MIN_HEIGHT - 4, Math.min(MAX_HEIGHT + 4, d.v0 - (e.clientX - d.x0) / pc.current));
    moveTape();
    kickAll(-d.sp * 2);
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

  const ofGender = useMemo(() => products.filter(p => p.gender === gender), [products, gender]);
  const fitting = useMemo(() => ofGender.filter(p => fitsHeight(p, height)), [ofGender, height]);
  const hanging = (fitting.length ? fitting.slice(0, 3) : ofGender.slice(0, 1)).filter(Boolean);
  const age = ageFor(height, locale);

  const show = () => {
    setFilterGender(gender);
    setHeightOn(fitting.length > 0);
    document.getElementById('catalog')?.scrollIntoView({ behavior: softMotion() ? 'smooth' : 'auto', block: 'start' });
  };

  const sexBtn = (g: Gender, label: string) => (
    <button type="button" aria-pressed={gender === g} onClick={() => setGender(g)}>
      {label}
    </button>
  );

  return (
    <section ref={hero} className="kc kc-hero" data-theme={season} id="top">
      <div className="kc-rod" />
      <div className="kc-hangs" key={hanging.map(p => p.id).join()}>
        {hanging.map((p, i) => (
          <HangItem key={p.id} product={p} index={i} onOpen={openProduct} startKick={i % 2 ? 2.2 : -2.2} />
        ))}
      </div>
      <div className="kc-w">
        <Title key={gender + locale} text={gender === 'girl' ? t('heroGirl') : t('heroBoy')} h1Ref={h1} />
        <div className="kc-lead">
          <div className="kc-sex">
            {sexBtn('girl', t('forGirl'))}
            {sexBtn('boy', t('forBoy'))}
          </div>
          <p>{t('heroLead')}</p>
        </div>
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
        style={{ visibility: ready ? undefined : 'hidden' }}
      >
        <div ref={run} className="run">
          {TICKS.map(v => {
            const major = HEIGHTS.includes(v);
            return (
              <span key={v}>
                <i className={`tk ${major ? 'l' : v % 2 ? '' : 'm'}`} style={{ left: `calc(${v} * var(--pc, 22px))` }} />
                {major && (
                  <span className={`nm ${v === height ? 'on' : ''}`} style={{ left: `calc(${v} * var(--pc, 22px))` }}>
                    {v}
                  </span>
                )}
              </span>
            );
          })}
        </div>
        <span className="pin" />
        <div className="say" aria-hidden="true">
          {t('heightIs', { cm: height })}
          <span>{t('usually', { age })}</span>
        </div>
        <button type="button" className="kc-btn go" onClick={show}>
          {fitting.length ? t('showCount', { count: fitting.length }) : t('showAll')}
        </button>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </section>
  );
}
