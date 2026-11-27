"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { formatNaira, type Product } from "@/lib/data";
import { addToCart } from "@/lib/store";
import { Availability } from "./Availability";
import { HeartButton } from "./HeartButton";
import { Price } from "./Price";
import { CartIcon } from "./icons";

export function ProductCard({ product }: { product: Product }) {
  const href = `/product/${product.id}`;

  return (
    <article className="flex flex-col rounded-2xl bg-white pb-2 shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative">
        <Link href={href} transitionTypes={["nav-forward"]} className="press block">
          <ViewTransition name={`photo-${product.id}`} share="morph" default="none">
            <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-blush">
              <Image src={product.image} alt={product.name} fill sizes="(min-width: 768px) 280px, 45vw" className="object-contain" />
            </div>
          </ViewTransition>
        </Link>
        <HeartButton product={product} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-2 pt-2">
        <h3 className="text-sm font-semibold sm:text-base">
          <Link href={href} transitionTypes={["nav-forward"]}>{product.name}</Link>
        </h3>
        <p className="mt-auto">
          <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
        </p>
        <Availability stock={product.stock} />
        <button
          type="button"
          onClick={() => addToCart(product)}
          disabled={product.stock === 0}
          className="press disabled:opacity-40 flex items-center justify-center gap-1.5 rounded-full bg-plum py-2.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-plum-dark sm:text-sm"
        >
          <CartIcon className="size-4" />
          {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-5">
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
