'use client';

/**
 * Живые мелочи витрины: вешалки качаются на пружине.
 * Один общий цикл requestAnimationFrame, который сам засыпает, когда всё успокоилось.
 */

export const softMotion = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Swing = { el: HTMLElement; a: number; w: number; k: number; i: number; group: string };

const swings = new Set<Swing>();
let raf = 0;
let last = 0;
let made = 0;

function tick(t: number) {
  const dt = Math.min(0.034, (t - last) / 1000);
  last = t;
  let live = false;
  swings.forEach(x => {
    if (Math.abs(x.a) + Math.abs(x.w) < 0.03) {
      if (x.a) {
        x.a = x.w = 0;
        x.el.style.rotate = '';
      }
      return;
    }
    // затухающая пружина: чем больше k, тем чаще колебания
    x.w += (-x.k * x.a - 1.7 * x.w) * dt;
    x.w = Math.max(-50, Math.min(50, x.w));
    x.a = Math.max(-12, Math.min(12, x.a + x.w * dt));
    x.el.style.rotate = `${x.a.toFixed(2)}deg`;
    live = true;
  });
  raf = live ? requestAnimationFrame(tick) : 0;
}

function wake() {
  if (!raf && typeof window !== 'undefined') {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

/** Подвесить элемент на пружину. Группа нужна, чтобы толкать только свою штангу. */
export function addSwing(el: HTMLElement, k = 16, startKick = 0, group = 'hero') {
  const s: Swing = { el, a: 0, w: softMotion() ? startKick : 0, k, i: made++, group };
  swings.add(s);
  wake();
  return {
    kick: (v: number) => {
      if (!softMotion()) return;
      s.w += v;
      wake();
    },
    remove: () => {
      swings.delete(s);
      el.style.rotate = '';
    },
  };
}

/** Толкнуть все вешалки группы, например когда тянут ленту или крутят штангу. */
export function kickAll(v: number, group = 'hero') {
  if (!softMotion()) return;
  swings.forEach(x => {
    if (x.group === group) x.w += v * (0.75 + (x.i % 3) * 0.2);
  });
  wake();
}

/**
 * «Ветер» от курсора: вешалки рядом с курсором качаются сильнее, дальние почти не двигаются.
 * v — скорость мыши по горизонтали.
 */
export function kickNear(clientX: number, v: number, group = 'hero', reach = 260) {
  if (!softMotion() || !v) return;
  swings.forEach(x => {
    if (x.group !== group) return;
    const r = x.el.getBoundingClientRect();
    const d = Math.abs(r.left + r.width / 2 - clientX);
    if (d < reach) x.w += v * (1 - d / reach);
  });
  wake();
}
