'use client';

import { softMotion } from './motion';

/** Фото вещи летит из карточки в сумку в шапке. */
export function flyToBag(from: HTMLElement | null, image: string) {
  const bag = document.getElementById('kc-bag');
  if (!from || !bag || !softMotion()) return;
  const a = from.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  if (!b.width) return;
  const f = document.createElement('div');
  f.className = 'kc-fly';
  const img = document.createElement('img');
  // берём уже загруженную картинку из карточки, чтобы не качать оригинал заново
  img.src = (from instanceof HTMLImageElement && from.currentSrc) || image;
  img.alt = '';
  f.append(img);
  document.body.append(f);
  const x = a.left + a.width / 2 - 75;
  const y = a.top + a.height / 2 - 75;
  const X = b.left + b.width / 2 - 75;
  const Y = b.top + b.height / 2 - 75;
  f.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(1.4)` },
      { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 10}px) scale(.8) rotate(-22deg)`, offset: 0.55 },
      { transform: `translate(${X}px,${Y}px) scale(.12) rotate(12deg)` },
    ],
    { duration: 760, easing: 'cubic-bezier(.5,0,.3,1)' },
  ).onfinish = () => f.remove();
}
