"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";

export interface CartItem {
  key: string; // productId::size::color
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  regularPrice: number;
  stock: number;
  quantity: number;
  size?: string;
  color?: string;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "key">, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "mahera_fashion_cart_v1";
const EMPTY: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((fn) => fn());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

const getSnapshot = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY;
    return cachedItems;
  } catch {
    return EMPTY;
  }
};

const getServerSnapshot = (): CartItem[] => EMPTY;

const writeCart = (next: CartItem[]) => {
  try {
    const raw = JSON.stringify(next);
    localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedItems = next;
  } catch {
    cachedItems = next;
  }
  emit();
};

const CartContext = createContext<CartContextValue | null>(null);

export const makeCartKey = (productId: string, size?: string, color?: string) =>
  `${productId}::${size || ""}::${color || ""}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "key">, options?: { openDrawer?: boolean }) => {
    const key = makeCartKey(incoming.productId, incoming.size, incoming.color);
    const prev = getSnapshot();
    const existing = prev.find((x) => x.key === key);
    const next = existing
      ? prev.map((x) =>
          x.key === key
            ? { ...x, quantity: Math.min(x.stock || 99, x.quantity + incoming.quantity) }
            : x
        )
      : [...prev, { ...incoming, key }];
    writeCart(next);
    if (options?.openDrawer !== false) {
      setDrawerOpen(true);
    }
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    const prev = getSnapshot();
    const next =
      quantity <= 0
        ? prev.filter((x) => x.key !== key)
        : prev.map((x) => (x.key === key ? { ...x, quantity: Math.min(x.stock || 99, quantity) } : x));
    writeCart(next);
  }, []);

  const removeItem = useCallback((key: string) => {
    writeCart(getSnapshot().filter((x) => x.key !== key));
  }, []);

  const clearCart = useCallback(() => writeCart([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems: items.reduce((sum, x) => sum + x.quantity, 0),
      subtotal: items.reduce((sum, x) => sum + x.price * x.quantity, 0),
      drawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, drawerOpen, openDrawer, closeDrawer, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
