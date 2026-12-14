"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, formatNaira, galleryFor, sizesFor, type Product } from "@/lib/data";
import { addToCart } from "@/lib/store";
import { quickView } from "@/lib/ui";
import { Availability } from "./Availability";
import { HeartButton } from "./HeartButton";
import { NotifyMe } from "./NotifyMe";
import { Price } from "./Price";
import { useProducts } from "./ProductsProvider";
import { SizePicker } from "./SizePicker";
import { ArrowIcon, CartIcon, CloseIcon } from "./icons";

// A quick look at a product, with sizes and Add to Cart, without leaving the page.
export function QuickView() {
  const id = quickView.use();
  const product = useProducts().find((p) => p.id === id);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (product && !el.open) el.showModal();
    if (!product && el.open) el.close();
  }, [product]);

  return (
    <dialog
      ref={dialog}
      onClose={() => quickView.set("")}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      aria-label={product ? `Quick view: ${product.name}` : "Quick view"}
      className="sheet m-0 mt-auto w-full bg-transparent p-0 md:m-auto md:h-fit md:w-fit"
    >
      {product && <Details key={product.id} product={product} close={() => dialog.current?.close()} />}
    </dialog>
  );
}

function Details({ product, close }: { product: Product; close: () => void }) {
  const sizes = sizesFor(product);
  const photos = galleryFor(product);
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState("");
  const [missing, setMissing] = useState(false);
  const soldOut = product.stock === 0;
  const category = categories.find((c) => c.id === product.category);

  const add = () => {
    if (sizes.length > 0 && !size) return setMissing(true);
    addToCart(product, size);
    close();
  };

  return (
    <div className="relative grid max-h-[92dvh] overflow-y-auto rounded-t-3xl bg-ivory pb-[env(safe-area-inset-bottom)] md:max-w-4xl md:grid-cols-[1.05fr_1fr] md:rounded-3xl">
      <button type="button" onClick={close} aria-label="Close" className="press absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-ivory/95 text-plum shadow-sm">
        <CloseIcon className="size-5" />
      </button>
      <div className="bg-blush p-3 md:p-4">
        <div className="relative mx-auto aspect-3/4 max-h-[46dvh] overflow-hidden rounded-2xl md:max-h-none">
          <Image src={photos[photo]} alt={product.name} fill sizes="(min-width: 768px) 440px, 90vw" className="object-contain" />
        </div>
        {photos.length > 1 && (
          <div className="mt-3 flex justify-center gap-2">
            {photos.map((src, i) => (
              <button key={src} type="button" onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`} aria-current={i === photo} className={`press relative size-12 overflow-hidden rounded-lg border-2 ${i === photo ? "border-plum" : "border-transparent opacity-70"}`}>
                <Image src={src} alt="" fill sizes="48px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 p-5 md:p-8">
        {category && <p className="eyebrow text-burgundy">{category.name}</p>}
        <h2 className="pr-10 font-serif text-3xl leading-tight font-semibold text-plum md:text-4xl">{product.name}</h2>
        <div className="text-xl">
          <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
        </div>
        <Availability stock={product.stock} />
        {product.description && <p className="line-clamp-4 text-sm leading-relaxed text-neutral-700">{product.description}</p>}
        {sizes.length > 0 && (
          <div className="flex flex-col gap-2 pt-1">
            <p className="text-sm font-semibold">{soldOut ? "Which size do you want? (optional)" : "Choose your size"}</p>
            <SizePicker label="Size" sizes={sizes} value={size} onChange={(next) => { setSize(next); setMissing(false); }} />
            {missing && <p role="alert" className="text-sm font-semibold text-red-700">Please choose a size first.</p>}
          </div>
        )}
        <div className="mt-2 flex items-center gap-2">
          <HeartButton product={product} className="size-12! shrink-0 border border-rose" />
          {soldOut ? (
            <NotifyMe product={product} size={size} className="flex-1 py-3 text-sm" />
          ) : (
            <button type="button" onClick={add} className="press flex flex-1 items-center justify-center gap-2 rounded-full bg-plum py-3.5 text-sm font-semibold text-white hover:bg-plum-dark">
              <CartIcon className="size-5" />
              Add to Cart
            </button>
          )}
        </div>
        <Link href={`/product/${product.id}`} onClick={close} className="mt-1 flex w-fit items-center gap-1.5 text-sm font-semibold text-burgundy underline-offset-4 hover:underline">
          View full details <ArrowIcon className="size-4" />
        </Link>
      </div>
    </div>
  );
}
