"use client";

import type { Product } from "@/lib/data";
import { toggleWishlist, wishlistStore } from "@/lib/store";
import { HeartIcon } from "./icons";

export function HeartButton({ product, className = "" }: { product: Product; className?: string }) {
  const liked = wishlistStore.use().includes(product.id);
  return (
    <button
      type="button"
      onClick={() => toggleWishlist(product.id)}
      aria-pressed={liked}
      aria-label={`Save ${product.name}`}
      className={`press grid size-10 place-items-center rounded-full bg-ivory/95 text-plum shadow-sm hover:bg-white ${className}`}
    >
      {/* The key replays the pop animation when the heart is filled. */}
      <HeartIcon key={String(liked)} className={`size-5 ${liked ? "pop fill-plum" : ""}`} />
    </button>
  );
}
