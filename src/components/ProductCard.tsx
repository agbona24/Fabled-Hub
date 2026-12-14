"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useState } from "react";
import { formatNaira, sizesFor, type Product } from "@/lib/data";
import { addToCart } from "@/lib/store";
import { quickView } from "@/lib/ui";
import { Availability } from "./Availability";
import { HeartButton } from "./HeartButton";
import { NotifyMe } from "./NotifyMe";
import { Price } from "./Price";
import { CloseIcon, EyeIcon, PlusIcon } from "./icons";

// "eager" loads the photo at once, for cards visible when the page opens.
export function ProductCard({ product, morph = true, eager = false }: { product: Product; morph?: boolean; eager?: boolean }) {
  const href = `/product/${product.id}`;
  const sizes = sizesFor(product);
  const soldOut = product.stock === 0;
  // Quick add: products with sizes show the sizes over the photo first.
  const [choosing, setChoosing] = useState(false);

  const quickAdd = () => {
    if (sizes.length === 0) addToCart(product);
    else setChoosing(true);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-blush">
        <Link href={href} transitionTypes={["nav-forward"]} className="block" tabIndex={choosing ? -1 : undefined}>
          <ViewTransition name={morph ? `photo-${product.id}` : undefined} share="morph" default="none">
            <div className="relative aspect-3/4 overflow-hidden">
              <Image
                src={product.image}
                alt={product.name}
                fill
                loading={eager ? "eager" : "lazy"}
                sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 48vw"
                className="object-cover object-top transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.05] motion-reduce:transition-none"
              />
            </div>
          </ViewTransition>
        </Link>
        <HeartButton product={product} className="absolute top-2.5 right-2.5 size-9!" />
        {product.isNew && <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-ivory/95 px-2.5 py-1 text-[0.6rem] font-bold tracking-[0.18em] text-burgundy uppercase">New</span>}

        {/* Quick view and quick add sit on the photo: always on phones, on hover with a mouse. */}
        {!choosing && (
          <div className="absolute inset-x-2.5 bottom-2.5 flex gap-2 transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100">
            <button type="button" onClick={() => quickView.set(product.id)} aria-label={`Quick view ${product.name}`} className="press grid size-9 shrink-0 place-items-center rounded-full bg-ivory/95 text-plum shadow-sm hover:bg-white">
              <EyeIcon className="size-[1.1rem]" />
            </button>
            {!soldOut && (
              <button type="button" onClick={quickAdd} className="press flex h-9 flex-1 items-center justify-center gap-1 rounded-full bg-plum/95 text-xs font-semibold tracking-wide text-white shadow-sm hover:bg-plum-dark max-md:w-9 max-md:flex-none max-md:ml-auto">
                <PlusIcon className="size-4" />
                <span className="max-md:sr-only">Quick Add</span>
              </button>
            )}
          </div>
        )}
        {choosing && (
          <div role="group" aria-label={`Choose a size for ${product.name}`} className="absolute inset-x-0 bottom-0 bg-ivory/95 p-2.5 backdrop-blur-sm">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[0.7rem] font-semibold tracking-wide text-plum">Select size</span>
              <button type="button" onClick={() => setChoosing(false)} aria-label="Close sizes" className="press -m-1 grid size-7 place-items-center rounded-full">
                <CloseIcon className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    addToCart(product, size);
                    setChoosing(false);
                  }}
                  className="press h-8 min-w-8 rounded-full border border-rose bg-white px-2 text-xs font-semibold text-plum hover:border-plum hover:bg-plum hover:text-white"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 px-0.5 pt-3">
        <h3 className="text-[0.9rem] leading-snug font-medium text-ink sm:text-[0.95rem]">
          <Link href={href} transitionTypes={["nav-forward"]} className="hover:text-burgundy">{product.name}</Link>
        </h3>
        <div className="text-[0.95rem] text-plum">
          <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
        </div>
        {sizes.length > 0 && <p className="text-[0.72rem] tracking-wide text-neutral-500">Sizes {sizes.join(" · ")}</p>}
        <Availability stock={product.stock} compact />
        {soldOut && <NotifyMe product={product} className="mt-1 py-2 text-xs" />}
      </div>
    </article>
  );
}

export function ProductGrid({ products, morph = true, eager = 0 }: { products: Product[]; morph?: boolean; eager?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
      {products.map((product, i) => <ProductCard key={product.id} product={product} morph={morph} eager={i < eager} />)}
    </div>
  );
}
