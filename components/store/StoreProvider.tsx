'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { useCart } from '@/contexts/CartContext';
import { DEFAULT_HEIGHT, HEIGHTS, type Gender, type Product } from '@/lib/store';
import ProductSheet from './ProductSheet';
import CartSheet from './CartSheet';

/**
 * Что покупатель уже выбрал: рост ребёнка, для кого, фильтры каталога.
 * Рост и пол запоминаем в браузере, чтобы на странице вещи сразу выбрать размер.
 */
type Shopper = {
  height: number;
  setHeight: (h: number) => void;
  gender: Gender;
  setGender: (g: Gender) => void;
  /** Каталог показывает только вещи на выбранный рост */
  heightOn: boolean;
  setHeightOn: (on: boolean) => void;
  filterGender: Gender | '';
  setFilterGender: (g: Gender | '') => void;
  openProduct: (p: Product) => void;
};

const ShopperContext = createContext<Shopper | undefined>(undefined);

export const useShopper = () => {
  const ctx = useContext(ShopperContext);
  if (!ctx) throw new Error('StoreProvider is missing');
  return ctx;
};

const KEY = 'kc-shopper';

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [height, setHeightRaw] = useState(DEFAULT_HEIGHT);
  const [gender, setGender] = useState<Gender>('girl');
  const [heightOn, setHeightOn] = useState(false);
  const [filterGender, setFilterGender] = useState<Gender | ''>('');
  const [product, setProduct] = useState<Product | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { openCart } = useCart();

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (HEIGHTS.includes(s.height)) setHeightRaw(s.height);
      if (s.gender === 'boy' || s.gender === 'girl') setGender(s.gender);
    } catch {}
    setLoaded(true);
    // После входа через Google возвращаемся с ?cart=1 и сразу открываем корзину
    const url = new URL(window.location.href);
    if (url.searchParams.get('cart') === '1') {
      url.searchParams.delete('cart');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      openCart();
    }
  }, [openCart]);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ height, gender }));
  }, [height, gender, loaded]);

  const setHeight = useCallback((h: number) => setHeightRaw(HEIGHTS.includes(h) ? h : DEFAULT_HEIGHT), []);
  const openProduct = useCallback((p: Product) => setProduct(p), []);

  const value = useMemo(
    () => ({ height, setHeight, gender, setGender, heightOn, setHeightOn, filterGender, setFilterGender, openProduct }),
    [height, setHeight, gender, heightOn, filterGender, openProduct],
  );

  return (
    <ShopperContext.Provider value={value}>
      {children}
      <ProductSheet product={product} onClose={() => setProduct(null)} />
      <CartSheet />
    </ShopperContext.Provider>
  );
}
