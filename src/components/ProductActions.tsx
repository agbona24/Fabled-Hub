"use client";

import { useRouter } from "next/navigation";
import type { Product } from "@/lib/data";
import { addToCart, cartStore, changeQuantity } from "@/lib/store";
import { HeartButton } from "./HeartButton";
import { CartIcon } from "./icons";

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const inCart = cartStore.use()[product.id] ?? 0;

  const buyNow = () => {
    if (!inCart) changeQuantity(product.id, 1);
    router.push("/cart", { transitionTypes: ["nav-forward"] });
  };

  return (
    <div style={{ viewTransitionName: "buy-bar" }} className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-blush bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:static md:border-0 md:bg-transparent md:p-0">
      <HeartButton product={product} className="size-12! shrink-0" />
      <button type="button" onClick={() => addToCart(product.id, product.name)} className="press flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-plum py-3 text-sm font-semibold whitespace-nowrap text-plum">
        <CartIcon className="size-5" />
        Add to Cart
      </button>
      <button type="button" onClick={buyNow} className="press flex-1 rounded-full border-2 border-plum bg-plum py-3 text-sm font-semibold whitespace-nowrap text-white">
        Order Now
      </button>
    </div>
  );
}
