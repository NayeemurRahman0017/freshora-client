import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { totalsOf } from '../lib/utils';
import type { CartItem, Product } from '../types';

interface CartCtx {
  items: CartItem[];
  count: number;
  totals: ReturnType<typeof totalsOf>;
  addToCart: (p: Product, qty?: number) => boolean;
  setQuantity: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);

const read = (key: string): CartItem[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const key = `gb_cart_${user?._id ?? 'guest'}`;
  const [cart, setCart] = useState(() => ({ key, items: read(key) }));
  // Use the current user's cart immediately when the account changes.
  const items = cart.key === key ? cart.items : read(key);

  useEffect(() => {
    if (cart.key === key) localStorage.setItem(key, JSON.stringify(cart.items));
  }, [cart, key]);

  const addToCart = useCallback(
    (p: Product, qty = 1) => {
      if (p.stock <= 0) {
        toast.error('This product is out of stock');
        return false;
      }
      const storeId = typeof p.store === 'string' ? p.store : p.store._id;
      let current = items;
      if (current.length && current[0].storeId !== storeId) {
        const ok = window.confirm(
          `Your cart has items from "${current[0].storeName}". An order can only contain one store's products.\n\nClear the cart and add this item from "${p.storeName}"?`
        );
        if (!ok) return false;
        current = [];
      }
      const existing = current.find((i) => i.productId === p._id);
      const nextQty = Math.min((existing?.quantity ?? 0) + qty, p.stock);
      if (existing && existing.quantity >= p.stock) {
        toast.error(`Only ${p.stock} available in stock`);
        return false;
      }
      const line: CartItem = {
        productId: p._id,
        name: p.name,
        image: p.image,
        unit: p.unit,
        price: p.finalPrice,
        originalPrice: p.price,
        quantity: nextQty,
        stock: p.stock,
        storeId,
        storeName: p.storeName,
      };
      setCart({ key, items: existing ? current.map((i) => (i.productId === p._id ? line : i)) : [...current, line] });
      toast.success(`${p.name} added to cart`);
      return true;
    },
    [items, key]
  );

  const setQuantity = useCallback((productId: string, qty: number) => {
    setCart((prev) => {
      const current = prev.key === key ? prev.items : read(key);
      return {
        key,
        items: current.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock)) } : i
        ),
      };
    });
  }, [key]);

  const removeItem = useCallback((productId: string) => {
    setCart((prev) => {
      const current = prev.key === key ? prev.items : read(key);
      return { key, items: current.filter((i) => i.productId !== productId) };
    });
  }, [key]);
  // also wipe storage so a cart that is still being (re)loaded for this user cannot come back
  const clear = useCallback(() => {
    localStorage.removeItem(key);
    setCart({ key, items: [] });
  }, [key]);

  const totals = useMemo(() => totalsOf(items), [items]);
  const value = useMemo(
    () => ({ items, count: totals.quantity, totals, addToCart, setQuantity, removeItem, clear }),
    [items, totals, addToCart, setQuantity, removeItem, clear]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}