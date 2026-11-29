"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { formatNaira, type Product } from "@/lib/data";
import { addToCart } from "@/lib/store";
import { Availability } from "./Availability";
import { HeartButton } from "./HeartButton";
import { NotifyMe } from "./NotifyMe";
import { Price } from "./Price";
import { CartIcon } from "./icons";

// "eager" loads the photo at once, for cards visible when the page opens.
export function ProductCard({ product, morph = true, eager = false }: { product: Product; morph?: boolean; eager?: boolean }) {
  const href = `/product/${product.id}`;

  return (
    <article className="flex flex-col rounded-2xl bg-white pb-2 shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative">
        <Link href={href} transitionTypes={["nav-forward"]} className="press block">
          <ViewTransition name={morph ? `photo-${product.id}` : undefined} share="morph" default="none">
            <div className="zoom-in relative aspect-3/4 overflow-hidden rounded-2xl bg-blush">
              <Image src={product.image} alt={product.name} fill loading={eager ? "eager" : "lazy"} sizes="(min-width: 768px) 280px, 45vw" className="object-contain" />
            </div>
          </ViewTransition>
        </Link>
        <HeartButton product={product} className="absolute top-2 right-2" />
        {product.isNew && <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-plum px-2 py-0.5 text-[0.65rem] font-bold text-white">New</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-2 pt-2">
        <h3 className="text-sm font-semibold sm:text-base">
          <Link href={href} transitionTypes={["nav-forward"]}>{product.name}</Link>
        </h3>
        <p className="mt-auto">
          <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
        </p>
        <Availability stock={product.stock} />
        {product.stock === 0 ? (
          <NotifyMe product={product} className="py-2 text-xs sm:text-sm" />
        ) : (
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="press flex items-center justify-center gap-1.5 rounded-full bg-plum py-2.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-plum-dark sm:text-sm"
          >
            <CartIcon className="size-4" />
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products, morph = true, eager = 0 }: { products: Product[]; morph?: boolean; eager?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-5">
      {products.map((product, i) => <ProductCard key={product.id} product={product} morph={morph} eager={i < eager} />)}
    </div>
  );
}
