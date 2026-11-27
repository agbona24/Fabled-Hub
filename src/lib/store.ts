"use client";

import { useSyncExternalStore } from "react";

// Small browser-saved store, so the cart and wishlist survive a page refresh.
function createStore<T>(key: string, initial: T) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const load = () => {
    if (loaded) return;
    loaded = true;
    try {
      const saved = localStorage.getItem(key);
      if (saved) value = JSON.parse(saved) as T;
    } catch {
      // Storage unavailable or corrupt: keep the initial value.
    }
  };

  const set = (update: (current: T) => T) => {
    load();
    value = update(value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
    listeners.forEach((notify) => notify());
  };

  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
    };
  };

  const use = () =>
    useSyncExternalStore(
      subscribe,
      () => {
        load();
        return value;
      },
      () => initial,
    );

  return { set, use };
}

export const cartStore = createStore<Record<string, number>>("fabled-cart", {});
export const wishlistStore = createStore<string[]>("fabled-wishlist", []);

export function changeQuantity(id: string, by: number) {
  cartStore.set((cart) => {
    const next = { ...cart, [id]: (cart[id] ?? 0) + by };
    if (next[id] <= 0) delete next[id];
    return next;
  });
}

export function toggleWishlist(id: string) {
  wishlistStore.set((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
}

// False during server rendering and first paint, true once saved data can be read.
const noop = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

// Short-lived "added to cart" message. The id restarts the animation each time.
let toast: { id: number; text: string } | null = null;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const toastListeners = new Set<() => void>();

function setToast(next: typeof toast) {
  toast = next;
  toastListeners.forEach((notify) => notify());
}

export function addToCart(id: string, name: string) {
  changeQuantity(id, 1);
  clearTimeout(toastTimer);
  setToast({ id: Date.now(), text: `${name} added to cart` });
  toastTimer = setTimeout(() => setToast(null), 2500);
}

export function useToast() {
  return useSyncExternalStore(
    (notify) => {
      toastListeners.add(notify);
      return () => {
        toastListeners.delete(notify);
      };
    },
    () => toast,
    () => null,
  );
}
