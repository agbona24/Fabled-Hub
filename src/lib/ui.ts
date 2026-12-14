"use client";

import { useSyncExternalStore } from "react";

// Screen-wide panels (search, quick view) that any button can open. Not saved anywhere.
function createSignal<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    set(next: T) {
      value = next;
      listeners.forEach((notify) => notify());
    },
    use() {
      return useSyncExternalStore(
        (notify) => {
          listeners.add(notify);
          return () => {
            listeners.delete(notify);
          };
        },
        () => value,
        () => initial,
      );
    },
  };
}

export const searchPanel = createSignal(false);
// The id of the product shown in the quick view, or "" when it is closed.
export const quickView = createSignal("");
