"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, startTransition, useState } from "react";
import { formatNaira, sizesFor } from "@/lib/data";
import { cartStore, changeQuantity, changeSize, parseCartKey, quantityInCart, useHydrated } from "@/lib/store";
import { CheckoutForm } from "./CheckoutForm";
import { EmptyState } from "./EmptyState";
import { LastOrder } from "./LastOrder";
import { useProducts } from "./ProductsProvider";
import { SizePicker } from "./SizePicker";
import { CartIcon } from "./icons";

export function CartView() {
  const cart = cartStore.use();
  const products = useProducts();
  // Set after an order attempt, to highlight items that still need a size.
  const [showMissing, setShowMissing] = useState(false);
  if (!useHydrated()) return null;

  const lines = Object.entries(cart).flatMap(([key, quantity]) => {
    const { id, size } = parseCartKey(key);
    const product = products.find((p) => p.id === id);
    if (!product) return [];
    // A size that is no longer offered has to be chosen again.
    return [{ ...product, key, size: sizesFor(product).includes(size) ? size : "", quantity }];
  });
  if (lines.length === 0) {
    return (
      <>
        <LastOrder />
        <EmptyState Icon={CartIcon} title="Your cart is empty" text="Add something you love and it will show up here." />
      </>
    );
  }

  const total = lines.reduce((sum, line) => sum + line.quantity * (line.price ?? 0), 0);
  const totalText = lines.some((line) => !line.price) ? "To be confirmed" : formatNaira(total);
  const change = (key: string, by: number) => startTransition(() => changeQuantity(key, by));

  // Why a line cannot be ordered because of stock, if it cannot.
  const stockProblem = (line: (typeof lines)[number]) => {
    if (line.stock === 0) return "Out of stock. Please remove it.";
    if (line.stock !== undefined && quantityInCart(cart, line.id) > line.stock) return `Only ${line.stock} available. Please reduce the quantity.`;
    return "";
  };

  // True when every item is available and has a size; otherwise scrolls to the first problem.
  const checkItems = () => {
    const first = lines.find((line) => stockProblem(line) || (sizesFor(line).length > 0 && !line.size));
    if (!first) return true;
    setShowMissing(true);
    document.getElementById(`line-${first.key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };

  return (
    <div className="md:grid md:grid-cols-2 md:items-start md:gap-8">
      <div>
        <ul className="flex flex-col gap-3">
          {lines.map((line) => {
            const sizes = sizesFor(line);
            const needsSize = sizes.length > 0 && !line.size;
            return (
              <ViewTransition key={line.key}>
                <li id={`line-${line.key}`} className={`rounded-2xl bg-white p-2 shadow-sm ${stockProblem(line) || (showMissing && needsSize) ? "ring-2 ring-red-500" : ""}`}>
                  <div className="flex items-center gap-3">
                    <Link href={`/product/${line.id}`} transitionTypes={["nav-forward"]} className="press relative h-24 w-18 shrink-0 overflow-hidden rounded-xl bg-blush">
                      <Image src={line.image} alt="" fill sizes="72px" className="object-contain" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{line.name}</p>
                      <p className="font-bold text-plum">{line.price ? formatNaira(line.price * line.quantity) : "Price on request"}</p>
                      <div className="mt-1 flex items-center gap-3">
                        <button type="button" onClick={() => change(line.key, -1)} aria-label={`Remove one ${line.name} ${line.size}`} className="press size-9 rounded-full bg-blush text-lg">−</button>
                        <span className="min-w-4 text-center font-semibold">{line.quantity}</span>
                        <button type="button" onClick={() => change(line.key, 1)} disabled={line.stock !== undefined && quantityInCart(cart, line.id) >= line.stock} aria-label={`Add one ${line.name} ${line.size}`} className="press size-9 rounded-full bg-blush text-lg disabled:opacity-40">+</button>
                        <button type="button" onClick={() => change(line.key, -line.quantity)} className="press ml-auto px-2 text-xs font-semibold text-neutral-500 underline">Remove</button>
                      </div>
                    </div>
                  </div>
                  {stockProblem(line) && <p role="alert" className="mt-2 px-1 text-sm font-semibold text-red-600">{stockProblem(line)}</p>}
                  {sizes.length > 0 && (
                    <div className="mt-2 border-t border-blush px-1 pt-2">
                      <p className={`mb-1.5 text-xs font-semibold ${needsSize ? "text-red-600" : "text-neutral-600"}`}>{needsSize ? "Choose a size" : "Size"}</p>
                      <SizePicker label={`Size for ${line.name}`} sizes={sizes} value={line.size} onChange={(size) => changeSize(line.key, size)} />
                    </div>
                  )}
                </li>
              </ViewTransition>
            );
          })}
        </ul>
        <p className="flex justify-between px-1 py-4 text-lg font-bold">
          <span>Total</span>
          <span>{totalText}</span>
        </p>
      </div>
      <CheckoutForm lines={lines} onCheck={checkItems} />
    </div>
  );
}
