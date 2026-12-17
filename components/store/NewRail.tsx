'use client';

import { useRef, PointerEvent } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { formatPrice, type Product } from '@/lib/store';
import { useShopper } from './StoreProvider';
import { kickAll } from './motion';
import HangItem from './HangItem';
import Reveal from './Reveal';

/** «Только повесили»: новые вещи висят на штанге, её можно тянуть мышкой. */
export default function NewRail({ products }: { products: Product[] }) {
  const t = useTranslations('Store');
  const { openProduct } = useShopper();
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x0: 0, s0: 0, moved: 0, lx: 0 });

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !rail.current) return;
    drag.current = { on: true, x0: e.clientX, s0: rail.current.scrollLeft, moved: 0, lx: e.clientX };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on || !rail.current) return;
    d.moved += Math.abs(e.clientX - d.lx);
    if (d.moved > 6 && !rail.current.classList.contains('drag')) {
      rail.current.classList.add('drag');
      rail.current.setPointerCapture(e.pointerId);
    }
    kickAll((e.clientX - d.lx) * -0.25);
    d.lx = e.clientX;
    rail.current.scrollLeft = d.s0 - (e.clientX - d.x0);
  };
  const onUp = () => {
    drag.current.on = false;
    rail.current?.classList.remove('drag');
  };
  const scrollBy = (dir: number) => {
    const r = rail.current;
    if (!r) return;
    r.scrollBy({ left: dir * r.clientWidth * 0.7 });
    kickAll(dir * -6);
  };

  return (
    <section className="kc kc-sec kc-rail" id="new">
      <div className="kc-w">
        <Reveal className="kc-hdr">
          <h2 className="kc-h2">{t('newTitle')}</h2>
          <div className="kc-arr">
            <button type="button" onClick={() => scrollBy(-1)} aria-label={t('prev')}>
              <ArrowLeft />
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label={t('next')}>
              <ArrowRight />
            </button>
          </div>
        </Reveal>
      </div>
      <div
        ref={rail}
        className="kc-rail2"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="ln">
          {products.map((p, i) => (
            <div className="sl" key={p.id}>
              <HangItem product={p} index={i + 3} onOpen={openProduct} canOpen={() => drag.current.moved <= 6} />
              <div>
                <b>{p.name}</b>
                <span className="kc-num">
                  {formatPrice(p.price)} {t('sum')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
