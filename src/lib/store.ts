"use client";

import { useSyncExternalStore } from "react";
import type { Customer } from "./order-message";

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
// Delivery details, kept only on the customer's own device for next time.
export const customerStore = createStore<Customer | null>("fabled-customer", null);
export const lastOrderStore = createStore<{ id: number; url: string } | null>("fabled-last-order", null);

// Each product and size is its own cart line, saved as "product-id::size".
export function cartKey(id: string, size = "") {
  return size ? `${id}::${size}` : id;
}

export function parseCartKey(key: string) {
  const [id, size = ""] = key.split("::");
  return { id, size };
}

export function changeQuantity(key: string, by: number) {
  cartStore.set((cart) => {
    const next = { ...cart, [key]: (cart[key] ?? 0) + by };
    if (next[key] <= 0) delete next[key];
    return next;
  });
}

// Changes a line's size in place. If that size is already in the cart, the two are combined.
export function changeSize(key: string, size: string) {
  cartStore.set((cart) => {
    const newKey = cartKey(parseCartKey(key).id, size);
    if (newKey === key) return cart;
    const next: Record<string, number> = {};
    for (const [current, quantity] of Object.entries(cart)) {
      const target = current === key ? newKey : current;
      next[target] = (next[target] ?? 0) + quantity;
    }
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

// How many of a product are in the cart, across all sizes.
export function quantityInCart(cart: Record<string, number>, id: string) {
  return Object.entries(cart).reduce((sum, [key, quantity]) => sum + (parseCartKey(key).id === id ? quantity : 0), 0);
}

function showToast(text: string) {
  clearTimeout(toastTimer);
  setToast({ id: Date.now(), text });
  toastTimer = setTimeout(() => setToast(null), 2500);
}

export function addToCart({ id, name, stock }: { id: string; name: string; stock?: number }, size = "") {
  let current: Record<string, number> = {};
  cartStore.set((cart) => (current = cart));
  if (stock !== undefined && quantityInCart(current, id) >= stock) {
    showToast(stock === 0 ? `${name} is out of stock` : `Only ${stock} of ${name} available`);
    return;
  }
  changeQuantity(cartKey(id, size), 1);
  showToast(`${name}${size ? ` (${size})` : ""} added to cart`);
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
