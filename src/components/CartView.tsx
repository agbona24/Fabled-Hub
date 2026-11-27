"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, startTransition } from "react";
import { formatNaira, products } from "@/lib/data";
import { cartStore, changeQuantity, useHydrated } from "@/lib/store";
import { CheckoutForm } from "./CheckoutForm";
import { EmptyState } from "./EmptyState";
import { CartIcon } from "./icons";

export function CartView() {
  const cart = cartStore.use();
  if (!useHydrated()) return null;

  const lines = products.filter((p) => cart[p.id]).map((p) => ({ ...p, quantity: cart[p.id] }));
  if (lines.length === 0) return <EmptyState Icon={CartIcon} title="Your cart is empty" text="Add something you love and it will show up here." />;

  const total = lines.reduce((sum, line) => sum + line.quantity * (line.price ?? 0), 0);
  const totalText = lines.some((line) => !line.price) ? "To be confirmed" : formatNaira(total);
  const change = (id: string, by: number) => startTransition(() => changeQuantity(id, by));

  return (
    <div className="md:grid md:grid-cols-2 md:items-start md:gap-8">
      <div>
        <ul className="flex flex-col gap-3">
          {lines.map((line) => (
            <ViewTransition key={line.id}>
              <li className="flex items-center gap-3 rounded-2xl bg-white p-2 shadow-sm">
                <Link href={`/product/${line.id}`} transitionTypes={["nav-forward"]} className="press relative h-24 w-18 shrink-0 overflow-hidden rounded-xl bg-blush">
                  <Image src={line.image} alt="" fill sizes="72px" className="object-contain" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{line.name}</p>
                  <p className="font-bold text-plum">{line.price ? formatNaira(line.price * line.quantity) : "Price on request"}</p>
                  <div className="mt-1 flex items-center gap-3">
                    <button type="button" onClick={() => change(line.id, -1)} aria-label={`Remove one ${line.name}`} className="press size-9 rounded-full bg-blush text-lg">−</button>
                    <span className="min-w-4 text-center font-semibold">{line.quantity}</span>
                    <button type="button" onClick={() => change(line.id, 1)} aria-label={`Add one ${line.name}`} className="press size-9 rounded-full bg-blush text-lg">+</button>
                    <button type="button" onClick={() => change(line.id, -line.quantity)} className="press ml-auto px-2 text-xs font-semibold text-neutral-500 underline">Remove</button>
                  </div>
                </div>
              </li>
            </ViewTransition>
          ))}
        </ul>
        <p className="flex justify-between px-1 py-4 text-lg font-bold">
          <span>Total</span>
          <span>{totalText}</span>
        </p>
      </div>
      <CheckoutForm lines={lines} totalText={totalText} />
    </div>
  );
}
