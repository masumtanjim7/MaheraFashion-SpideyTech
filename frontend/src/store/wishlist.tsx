"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useAuth } from "./auth";
import { syncWishlistApi, toggleWishlistApi } from "@/services/auth.service";

interface WishlistContextValue {
  ids: string[];
  count: number;
  isWishlisted: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
}

const STORAGE_KEY = "mahera_fashion_wishlist_v1";
const EMPTY: string[] = [];

let cachedRaw: string | null = null;
let cachedIds: string[] = EMPTY;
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

const getSnapshot = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedIds;
    cachedRaw = raw;
    if (!raw) {
      cachedIds = EMPTY;
      return cachedIds;
    }
    const parsed = JSON.parse(raw);
    cachedIds = Array.isArray(parsed) ? parsed : EMPTY;
    return cachedIds;
  } catch {
    return EMPTY;
  }
};

const getServerSnapshot = (): string[] => EMPTY;

const writeIds = (next: string[]) => {
  const unique = Array.from(new Set(next));
  try {
    const raw = JSON.stringify(unique);
    localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedIds = unique;
  } catch {
    cachedIds = unique;
  }
  emit();
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const syncedUserRef = useRef<string | null>(null);

  // Sync localStorage wishlist with MongoDB when user logs in
  useEffect(() => {
    if (!user) {
      syncedUserRef.current = null;
      return;
    }
    if (syncedUserRef.current === user._id) return;
    syncedUserRef.current = user._id;

    const localIds = getSnapshot();
    syncWishlistApi(localIds)
      .then((res) => writeIds(res.data.ids))
      .catch(() => {});
  }, [user]);

  const toggle = useCallback(
    async (productId: string) => {
      const current = getSnapshot();
      const exists = current.includes(productId);
      const optimistic = exists ? current.filter((id) => id !== productId) : [...current, productId];
      writeIds(optimistic);

      if (user) {
        try {
          const res = await toggleWishlistApi(productId);
          writeIds(res.data.ids);
        } catch {
          // revert on error
          writeIds(current);
        }
      }
    },
    [user]
  );

  const isWishlisted = useCallback((productId: string) => ids.includes(productId), [ids]);

  const value = useMemo(
    () => ({ ids, count: ids.length, isWishlisted, toggle }),
    [ids, isWishlisted, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
