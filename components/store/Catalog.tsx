'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Ruler, Search, X } from 'lucide-react';
import { HEIGHTS, fitsHeight, sizeForHeight, type Gender, type Product } from '@/lib/store';
import { useShopper } from './StoreProvider';
import ProductCard from './ProductCard';
import Reveal from './Reveal';
import Segmented from './Segmented';

type Sort = 'new' | 'cheap' | 'dear';

/** Весь магазин: фильтр по росту, для кого, поиск и порядок. */
export default function Catalog({
  products,
  initialGender,
  page = false,
  title,
}: {
  products: Product[];
  initialGender?: Gender;
  page?: boolean;
  /** Заголовок страницы вместо «Весь магазин», например «Одежда для девочек». */
  title?: string;
}) {
  const t = useTranslations('Store');
  const { height, setHeight, heightOn, setHeightOn, filterGender, setFilterGender } = useShopper();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('new');

  useEffect(() => {
    if (initialGender) setFilterGender(initialGender);
  }, [initialGender, setFilterGender]);

  const list = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const l = products.filter(
      p =>
        (!filterGender || p.gender === filterGender) &&
        (!heightOn || fitsHeight(p, height)) &&
        words.every(w => `${p.name} ${p.description}`.toLowerCase().includes(w)),
    );
    if (sort === 'cheap') l.sort((a, b) => a.price - b.price);
    if (sort === 'dear') l.sort((a, b) => b.price - a.price);
    return l;
  }, [products, filterGender, heightOn, height, q, sort]);

  const step = (d: number) => {
    const i = HEIGHTS.indexOf(height) + d;
    if (HEIGHTS[i]) setHeight(HEIGHTS[i]);
  };
  const reset = () => {
    setQ('');
    setFilterGender('');
    setHeightOn(false);
    setSort('new');
  };
  const genders: [Gender | '', string][] = [
    ['', t('all')],
    ['girl', t('navGirls')],
    ['boy', t('navBoys')],
  ];
  const big = list.length > 4 && !q ? list[0].id : null;
  const Title = page ? 'h1' : 'h2';

  return (
    <section className="kc kc-cat" id="catalog" style={{ paddingTop: page ? 'clamp(32px,5vw,72px)' : 'clamp(64px,9vw,130px)' }}>
      <div className="kc-w">
        <Reveal className="kc-hdr">
          <Title className="kc-h2">{title ?? t('catalogTitle')}</Title>
          <p>{t('catalogText')}</p>
        </Reveal>
      </div>
      <div className="kc-fil">
        <div className="kc-w">
          <Segmented id="cat" value={filterGender} options={genders} onChange={setFilterGender} label={t('forWhom')} />
          <div className="more">
            {heightOn ? (
              <span className="kc-sz">
                <button type="button" onClick={() => step(-1)} aria-label={t('smaller')}>
                  −
                </button>
                <span className="kc-num">{t('heightChip', { cm: height })}</span>
                <button type="button" onClick={() => step(1)} aria-label={t('bigger')}>
                  +
                </button>
                <button type="button" onClick={() => setHeightOn(false)} aria-label={t('anyHeight')}>
                  <X size={18} />
                </button>
              </span>
            ) : (
              <button type="button" className="kc-chip ln" onClick={() => setHeightOn(true)}>
                <Ruler size={17} />
                {t('pickHeight')}
              </button>
            )}
            <label className="kc-search">
              <Search />
              <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
            </label>
            <select className="kc-chip sel" value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label={t('sortLabel')}>
              <option value="new">{t('sortNew')}</option>
              <option value="cheap">{t('sortCheap')}</option>
              <option value="dear">{t('sortDear')}</option>
            </select>
            <span className="count kc-num" aria-live="polite">
              {t('models', { count: list.length })}
            </span>
          </div>
        </div>
      </div>
      <div className="kc-w">
        <LayoutGroup>
          <div className="kc-grid" style={{ minHeight: '50vh' }}>
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  big={p.id === big}
                  priority={page && i < 4}
                  fit={heightOn ? sizeForHeight(p, height) : null}
                />
              ))}
            </AnimatePresence>
            {list.length === 0 && (
              <div className="kc-none">
                {heightOn && !q ? (
                  <>
                    <h3 className="kc-h3">{t('emptyHeight', { cm: height })}</h3>
                    <p className="kc-dim">{t('emptyHeightText')}</p>
                    <button type="button" className="kc-btn" onClick={() => setHeightOn(false)}>
                      {t('anyHeight')}
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="kc-h3">{t('emptySearch')}</h3>
                    <button type="button" className="kc-btn" onClick={reset}>
                      {t('reset')}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
}
