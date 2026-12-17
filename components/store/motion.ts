'use client';

import type { Season } from '@/lib/store';
export type { Season };

/**
 * Живые мелочи витрины: вешалки качаются на пружине, снег ложится на ленту.
 * Один общий цикл requestAnimationFrame, который сам засыпает, когда всё успокоилось.
 */

export const softMotion = () =>
  typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Swing = { el: HTMLElement; a: number; w: number; k: number; i: number };
type Ticker = { visible: boolean; step: (dt: number) => void };

const swings = new Set<Swing>();
const tickers = new Set<Ticker>();
let raf = 0;
let last = 0;

function tick(t: number) {
  const dt = Math.min(0.034, (t - last) / 1000);
  last = t;
  let live = false;
  swings.forEach(x => {
    if (Math.abs(x.a) + Math.abs(x.w) < 0.04) {
      if (x.a) {
        x.a = x.w = 0;
        x.el.style.transform = '';
      }
      return;
    }
    x.w += (-x.k * x.a - 1.5 * x.w) * dt;
    x.w = Math.max(-60, Math.min(60, x.w));
    x.a = Math.max(-16, Math.min(16, x.a + x.w * dt));
    x.el.style.transform = `rotate(${x.a.toFixed(2)}deg)`;
    live = true;
  });
  tickers.forEach(s => {
    if (s.visible) {
      s.step(dt);
      live = true;
    }
  });
  raf = live ? requestAnimationFrame(tick) : 0;
}

function wake() {
  if (!raf && typeof window !== 'undefined') {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

/** Подвесить элемент на пружину. k — жёсткость: чем больше, тем быстрее качается. */
export function addSwing(el: HTMLElement, k = 16, startKick = 0) {
  const s: Swing = { el, a: 0, w: softMotion() ? startKick : 0, k, i: swings.size };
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
      el.style.transform = '';
    },
  };
}

/** Толкнуть все вешалки сразу, например когда тянут ленту. */
export function kickAll(v: number) {
  if (!softMotion()) return;
  swings.forEach(x => (x.w += v * (0.7 + (x.i % 3) * 0.25)));
  wake();
}

const shakers = new Set<(v: number) => void>();
/** Встряхнуть снег, лежащий на ленте. */
export const shakeSnow = (v: number) => shakers.forEach(f => f(v));

type Flake = { x: number; y: number; r: number; v: number; p: number; z: number };
type Bit = { x: number; y: number; vx: number; vy: number; r: number; l: number };

/**
 * Снег или лепестки на canvas. floor() — высота, на которой снег ложится сугробом
 * (верх ленты). Без floor снег просто падает сквозь блок.
 */
export function startFlakes(cv: HTMLCanvasElement, host: HTMLElement, season: Season, floor?: () => number) {
  if (season === 'base') {
    cv.hidden = true;
    return () => {};
  }
  const g = cv.getContext('2d');
  if (!g) return () => {};
  const winter = season === 'winter';
  let W = 0,
    H = 0,
    D = 1;
  let P: Flake[] = [];
  let B: Bit[] = [];
  let hs = new Float32Array(0);
  let wind = 0;

  const fresh = (anywhere: boolean): Flake => {
    const z = Math.random();
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -20,
      r: winter ? 1.2 + z * 3.6 : 5 + z * 6,
      v: 26 + z * 62,
      p: Math.random() * 7,
      z,
    };
  };
  const size = () => {
    D = Math.min(2, window.devicePixelRatio || 1);
    W = host.clientWidth;
    H = host.clientHeight;
    cv.width = W * D;
    cv.height = H * D;
    hs = new Float32Array(Math.ceil(W / 6) + 2);
    for (let i = 0; i < hs.length; i++) hs[i] = 4 + 3 * Math.sin(i * 0.11) + 2 * Math.sin(i * 0.037);
    const n = Math.round(Math.min(150, W / 9) * (winter ? 1 : 0.4));
    P = Array.from({ length: n }, () => fresh(true));
  };
  const fl = () => (floor ? floor() : H + 20);

  const shake = (v: number) => {
    if (!winter || !floor) return;
    const y = fl();
    for (let i = 0; i < hs.length; i++) {
      if (hs[i] > 2 && Math.random() < Math.min(0.5, v / 60)) {
        const t = Math.min(hs[i], 1 + v / 6);
        hs[i] -= t;
        if (B.length < 260) B.push({ x: i * 6, y: y - 3, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 90, r: 1 + Math.random() * 2.4, l: 1 });
      }
    }
    wind += (Math.random() - 0.5) * v;
  };

  const step = (dt: number) => {
    g.setTransform(D, 0, 0, D, 0, 0);
    g.clearRect(0, 0, W, H);
    const y0 = fl();
    wind *= 0.97;
    for (const f of P) {
      f.p += dt * 1.4;
      f.y += f.v * dt;
      f.x += (Math.sin(f.p) * 12 + wind * (0.4 + f.z)) * dt;
      if (f.x < -12) f.x = W + 10;
      if (f.x > W + 12) f.x = -10;
      const i = Math.max(0, Math.min(hs.length - 1, Math.round(f.x / 6)));
      if (f.y > y0 - hs[i]) {
        if (floor && winter) {
          for (let k = -2; k <= 2; k++) {
            const j = i + k;
            if (j >= 0 && j < hs.length) hs[j] = Math.min(15, hs[j] + ((3 - Math.abs(k)) * 0.17 * f.r) / 3);
          }
        }
        Object.assign(f, fresh(false));
        continue;
      }
      if (winter) {
        g.globalAlpha = 0.45 + f.z * 0.55;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(f.x, f.y, f.r, 0, 7);
        g.fill();
      } else {
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.p * 0.8);
        g.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(f.p)));
        g.globalAlpha = 0.92;
        g.fillStyle = f.z > 0.5 ? '#ffd3de' : '#fff';
        g.beginPath();
        g.ellipse(0, 0, f.r, f.r * 0.62, 0, 0, 7);
        g.fill();
        g.restore();
      }
    }
    g.globalAlpha = 1;
    g.fillStyle = '#fff';
    if (floor && winter) {
      g.beginPath();
      g.moveTo(0, y0 + 2);
      for (let i = 0; i < hs.length; i++) {
        const a = (hs[Math.max(0, i - 1)] + hs[i] + hs[Math.min(hs.length - 1, i + 1)]) / 3;
        g.lineTo(i * 6, y0 - a);
      }
      g.lineTo(W, y0 + 2);
      g.fill();
    }
    B = B.filter(b => {
      b.vy += 420 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.l -= dt * 0.9;
      if (b.l <= 0) return false;
      g.globalAlpha = Math.min(1, b.l * 2);
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, 7);
      g.fill();
      return true;
    });
    g.globalAlpha = 1;
  };

  size();
  const ticker: Ticker = { visible: false, step };
  if (!softMotion()) {
    // Без анимации рисуем один неподвижный кадр
    step(0.016);
    return () => {};
  }
  tickers.add(ticker);
  shakers.add(shake);
  const io = new IntersectionObserver(e => {
    ticker.visible = e[0].isIntersecting;
    if (ticker.visible) wake();
  });
  io.observe(host);
  const ro = new ResizeObserver(() => {
    if (Math.abs(host.clientWidth - W) > 2 || Math.abs(host.clientHeight - H) > 40) size();
  });
  ro.observe(host);
  return () => {
    io.disconnect();
    ro.disconnect();
    tickers.delete(ticker);
    shakers.delete(shake);
  };
}
