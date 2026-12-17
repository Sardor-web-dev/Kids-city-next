'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import type { Gender, Product } from '@/lib/store';

/** Строка корзины. Одна и та же вещь в двух размерах — это две строки. */
export type CartLine = {
  key: string;
  id: number;
  name: string;
  image: string;
  price: number;
  gender: Gender;
  size: string;
  quantity: number;
};

type CartContextType = {
  lines: CartLine[];
  count: number;
  total: number;
  /** Корзина уже прочитана из браузера. До этого счётчик не показываем, чтобы не мигал ноль. */
  ready: boolean;
  add: (product: Product, size: string | number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** Растёт при каждом добавлении, по нему подпрыгивает сумка в шапке. */
  bump: number;
};

const STORAGE_KEY = 'cartItems';
const MAX_QUANTITY = 50;
const lineKey = (id: number, size: string) => `${id}:${size}`;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('CartProvider is missing');
  return context;
};

/** Читает корзину, в том числе в старом формате сайта (Image, selectedSize). */
export function readStored(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const merged = new Map<string, CartLine>();
    for (const x of data) {
      if (!x || typeof x !== 'object') continue;
      const id = Number(x.id);
      const size = String(x.size ?? x.selectedSize ?? '').trim();
      const quantity = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(Number(x.quantity) || 1)));
      if (!Number.isInteger(id) || id <= 0 || !size) continue;
      const key = lineKey(id, size);
      const prev = merged.get(key);
      merged.set(key, {
        key,
        id,
        name: String(x.name ?? ''),
        image: String(x.image ?? x.Image ?? ''),
        price: Number(x.price) || 0,
        gender: x.gender === 'boy' ? 'boy' : 'girl',
        size,
        quantity: Math.min(MAX_QUANTITY, (prev?.quantity ?? 0) + quantity),
      });
    }
    return [...merged.values()];
  } catch {
    return [];
  }
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    setLines(readStored(localStorage.getItem(STORAGE_KEY)));
    setReady(true);
    // Корзина в другой вкладке поменялась, подтягиваем
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(readStored(e.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((product: Product, rawSize: string | number) => {
    const size = String(rawSize);
    const key = lineKey(product.id, size);
    setLines(prev => {
      const hit = prev.find(l => l.key === key);
      if (hit) {
        return prev.map(l => (l.key === key ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + 1) } : l));
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          gender: product.gender,
          size,
          quantity: 1,
        },
      ];
    });
    setBump(b => b + 1);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines(prev =>
      quantity < 1
        ? prev.filter(l => l.key !== key)
        : prev.map(l => (l.key === key ? { ...l, quantity: Math.min(MAX_QUANTITY, Math.floor(quantity)) } : l)),
    );
  }, []);

  const remove = useCallback((key: string) => setLines(prev => prev.filter(l => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);
  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  const value = useMemo<CartContextType>(() => {
    const count = lines.reduce((s, l) => s + l.quantity, 0);
    const total = lines.reduce((s, l) => s + l.quantity * l.price, 0);
    return { lines, count, total, ready, add, setQuantity, remove, clear, isOpen, openCart, closeCart, bump };
  }, [lines, ready, add, setQuantity, remove, clear, isOpen, openCart, closeCart, bump]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
