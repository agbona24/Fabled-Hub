"use client";

import { useHydrated, wishlistStore } from "@/lib/store";
import { EmptyState } from "./EmptyState";
import { ProductGrid } from "./ProductCard";
import { useProducts } from "./ProductsProvider";
import { HeartIcon } from "./icons";

export function SavedList() {
  const ids = wishlistStore.use();
  const products = useProducts();
  if (!useHydrated()) return null;
  const saved = products.filter((p) => ids.includes(p.id));
  if (saved.length === 0) return <EmptyState Icon={HeartIcon} title="Nothing saved yet" text="Tap the heart on any item to keep it here." />;
  return <ProductGrid products={saved} />;
}
