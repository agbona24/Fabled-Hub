"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { sizesFor, type Product } from "@/lib/data";
import { addToCart, cartKey, cartStore } from "@/lib/store";
import { HeartButton } from "./HeartButton";
import { NotifyMe } from "./NotifyMe";
import { SizePicker } from "./SizePicker";
import { CartIcon } from "./icons";

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const cart = cartStore.use();
  const sizes = sizesFor(product);
  const [size, setSize] = useState("");
  const [missing, setMissing] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const soldOut = product.stock === 0;

  // True once a size is chosen; otherwise points the customer to the sizes.
  const hasSize = () => {
    if (sizes.length === 0 || size) return true;
    setMissing(true);
    picker.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };

  const add = () => {
    if (hasSize()) addToCart(product, size);
  };

  const buyNow = () => {
    if (!hasSize()) return;
    if (!cart[cartKey(product.id, size)]) addToCart(product, size);
    router.push("/cart", { transitionTypes: ["nav-forward"] });
  };

  return (
    <>
      {sizes.length > 0 && (
        <div ref={picker} className="flex flex-col gap-2">
          <p className="font-semibold">{soldOut ? "Which size do you want? (optional)" : "Choose your size"}</p>
          <SizePicker label="Size" sizes={sizes} value={size} onChange={(next) => { setSize(next); setMissing(false); }} />
          {missing && <p role="alert" className="text-sm font-semibold text-red-600">Please choose a size first.</p>}
        </div>
      )}
      <div style={{ viewTransitionName: "buy-bar" }} className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-blush bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:static md:border-0 md:bg-transparent md:p-0">
        <HeartButton product={product} className="size-12! shrink-0" />
        {soldOut ? (
          <NotifyMe product={product} size={size} className="flex-1 py-3 text-sm" />
        ) : (
          <>
            <button type="button" onClick={add} className="press flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-plum py-3 text-sm font-semibold whitespace-nowrap text-plum">
              <CartIcon className="size-5" />
              Add to Cart
            </button>
            <button type="button" onClick={buyNow} className="press flex-1 rounded-full border-2 border-plum bg-plum py-3 text-sm font-semibold whitespace-nowrap text-white">
              Order Now
            </button>
          </>
        )}
      </div>
    </>
  );
}
