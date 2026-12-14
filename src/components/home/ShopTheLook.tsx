"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatNaira, sizesFor, type Look, type Product } from "@/lib/data";
import { addToCart } from "@/lib/store";
import { Availability } from "../Availability";
import { HeartButton } from "../HeartButton";
import { NotifyMe } from "../NotifyMe";
import { Price } from "../Price";
import { SizePicker } from "../SizePicker";
import { ArrowIcon, CartIcon, PlusIcon } from "../icons";

export type ShoppableLook = Look & { products: Product[] };

// Styled photos with a marker on each piece. Choosing a piece shows the real product,
// its sizes and stock, and adds it to the cart.
export function ShopTheLook({ looks }: { looks: ShoppableLook[] }) {
  const [lookIndex, setLookIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState<number | null>(null);
  const look = looks[lookIndex];
  if (!look) return null;
  const product = itemIndex === null ? undefined : look.products[itemIndex];

  const chooseLook = (i: number) => {
    setLookIndex(i);
    setItemIndex(null);
  };

  return (
    <section aria-labelledby="look-title" className="bg-blush/60 py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-10">
        <div data-reveal className="flex flex-col items-center text-center">
          <p className="eyebrow text-burgundy">Shop the Look</p>
          <h2 id="look-title" className="mt-3 font-serif text-[clamp(2.3rem,5vw,3.8rem)] leading-none font-semibold text-plum">Styled by Fabled Hub</h2>
          <p className="mt-3 max-w-md text-sm text-neutral-600">Tap the marker on a look to see the piece, choose your size and add it to your cart.</p>
        </div>

        <div role="tablist" aria-label="Looks" className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 md:justify-center">
          {looks.map((l, i) => (
            <button key={l.id} role="tab" type="button" aria-selected={i === lookIndex} onClick={() => chooseLook(i)} className={`press flex shrink-0 items-center gap-2 rounded-full border py-1 pr-4 pl-1 text-sm font-medium transition-colors ${i === lookIndex ? "border-plum bg-plum text-white" : "border-rose bg-ivory text-plum hover:border-plum"}`}>
              <span className="relative size-8 overflow-hidden rounded-full bg-blush">
                <Image src={l.image} alt="" fill sizes="32px" className="object-cover object-top" />
              </span>
              {l.title}
            </button>
          ))}
        </div>

        <div className="mt-8 grid items-center gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-14">
          <div className="relative mx-auto w-full max-w-md">
            <div key={look.id} className="fade-up relative mx-auto overflow-hidden rounded-[1.75rem] bg-sand shadow-[0_30px_60px_-35px_rgb(77_18_57/0.6)]" style={{ "--delay": "0s", aspectRatio: `${look.width} / ${look.height}`, width: `min(100%, calc(72svh * ${look.width / look.height}))` } as React.CSSProperties}>
              <Image src={look.image} alt={`${look.title} look`} fill sizes="(min-width: 768px) 28rem, 92vw" className="object-cover" />
              {look.items.map((item, i) => (
                <button
                  key={item.productId}
                  type="button"
                  onClick={() => setItemIndex(i)}
                  aria-pressed={itemIndex === i}
                  aria-label={`Show the ${item.label}`}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={`hotspot press absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-lg transition-colors ${itemIndex === i ? "bg-plum text-white" : "bg-ivory text-plum"}`}
                >
                  <PlusIcon className={`size-4 transition-transform duration-300 ${itemIndex === i ? "rotate-45" : ""}`} />
                </button>
              ))}
            </div>
          </div>

          <div aria-live="polite" className="min-h-64">
            {product ? (
              <LookItem key={`${look.id}-${product.id}`} product={product} />
            ) : (
              <div className="flex flex-col items-start gap-4">
                <p className="font-serif text-4xl font-semibold text-plum italic">{look.title}</p>
                <p className="text-sm text-neutral-600">{look.items.length === 1 ? "One piece in this look." : `${look.items.length} pieces in this look.`} Select it to shop.</p>
                <ul className="flex flex-wrap gap-2">
                  {look.items.map((item, i) => (
                    <li key={item.productId}>
                      <button type="button" onClick={() => setItemIndex(i)} className="press flex items-center gap-2 rounded-full border border-plum px-5 py-2.5 text-sm font-semibold text-plum hover:bg-plum hover:text-white">
                        <PlusIcon className="size-4" /> {look.products[i].name}
                        {look.products[i].price ? <span className="font-normal opacity-80">· {formatNaira(look.products[i].price!)}</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function LookItem({ product }: { product: Product }) {
  const sizes = sizesFor(product);
  const [size, setSize] = useState("");
  const [missing, setMissing] = useState(false);
  const soldOut = product.stock === 0;

  const add = () => {
    if (sizes.length > 0 && !size) return setMissing(true);
    addToCart(product, size);
  };

  return (
    <div className="fade-up flex flex-col gap-4 rounded-[1.5rem] bg-ivory p-6 shadow-[0_20px_50px_-30px_rgb(77_18_57/0.5)] md:p-8" style={{ "--delay": "0s" } as React.CSSProperties}>
      <div className="flex gap-4">
        <span className="relative h-24 w-18 shrink-0 overflow-hidden rounded-xl bg-blush">
          <Image src={product.image} alt="" fill sizes="72px" className="object-cover object-top" />
        </span>
        <div className="min-w-0">
          <h3 className="font-serif text-[1.9rem] leading-tight font-semibold text-plum">{product.name}</h3>
          <div className="mt-1 text-lg">
            <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
          </div>
          <Availability stock={product.stock} />
        </div>
      </div>
      {sizes.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">{soldOut ? "Which size do you want? (optional)" : "Choose your size"}</p>
          <SizePicker label={`Size for ${product.name}`} sizes={sizes} value={size} onChange={(next) => { setSize(next); setMissing(false); }} />
          {missing && <p role="alert" className="text-sm font-semibold text-red-700">Please choose a size first.</p>}
        </div>
      )}
      <div className="flex items-center gap-2">
        <HeartButton product={product} className="size-12! shrink-0 border border-rose" />
        {soldOut ? (
          <NotifyMe product={product} size={size} className="flex-1 py-3 text-sm" />
        ) : (
          <button type="button" onClick={add} className="press flex flex-1 items-center justify-center gap-2 rounded-full bg-plum py-3.5 text-sm font-semibold text-white hover:bg-plum-dark">
            <CartIcon className="size-5" /> Add to Cart
          </button>
        )}
      </div>
      <Link href={`/product/${product.id}`} transitionTypes={["nav-forward"]} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-burgundy underline-offset-4 hover:underline">
        View full details <ArrowIcon className="size-4" />
      </Link>
    </div>
  );
}
