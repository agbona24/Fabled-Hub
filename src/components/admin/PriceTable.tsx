"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { savePrices } from "@/app/admin/actions";
import { categories } from "@/lib/data";
import type { AdminProduct } from "@/lib/server/products";
import { button, field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

export function PriceTable({ products }: { products: AdminProduct[] }) {
  const { state, pending, onSubmit } = useAdminForm(savePrices);
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const shown = (product: AdminProduct) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()) && (!lowOnly || (product.stock !== undefined && product.stock <= 3));

  return (
    <>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" aria-label="Search products" className={`mb-3 ${field}`} />
      <p className="mb-3 text-xs text-neutral-600">To put an item on <b>Sale</b>, set an old price higher than its price. Products you add appear under <b>New Arrivals</b> for 30 days.</p>
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="size-5 accent-plum" />
        Show only low or out of stock
      </label>
      <form onSubmit={onSubmit}>
        <ul className="flex flex-col gap-3">
          {products.map((product) => {
            const category = categories.find((c) => c.id === product.category);
            const type = category?.types?.find((t) => t.id === product.type);
            return (
              // Hidden rather than removed while searching, so unsaved edits are kept.
              <li key={product.id} hidden={!shown(product)} className="rounded-2xl bg-white p-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="relative h-20 w-15 shrink-0 overflow-hidden rounded-lg bg-blush">
                    <Image src={product.image} alt="" fill sizes="60px" className="object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-neutral-500">
                      {[category?.name, type?.name].filter(Boolean).join(" · ")}
                      {product.hidden && <span className="ml-2 font-bold text-red-600">Hidden</span>}
                      {product.stock === 0 && <span className="ml-2 font-bold text-red-600">Out of stock</span>}
                    </p>
                  </div>
                  <Link href={`/admin/products/${product.id}`} className="press shrink-0 rounded-full border border-plum px-4 py-1.5 text-sm font-semibold text-plum">Edit</Link>
                </div>
                {/* The key refreshes the box when the saved price changes. */}
                <div className="mt-3 grid grid-cols-3 items-end gap-2">
                  <label className="text-xs font-semibold">
                    Price (₦)
                    <input key={product.price} name={`price:${product.id}`} defaultValue={product.price ?? ""} inputMode="numeric" placeholder="On request" className={`mt-1 ${field}`} />
                  </label>
                  <label className="text-xs font-semibold">
                    Old price (₦)
                    <input key={product.oldPrice} name={`old:${product.id}`} defaultValue={product.oldPrice ?? ""} inputMode="numeric" placeholder="Optional" className={`mt-1 ${field}`} />
                  </label>
                  <label className="text-xs font-semibold">
                    Stock
                    <input key={product.stock} name={`stock:${product.id}`} defaultValue={product.stock ?? ""} inputMode="numeric" placeholder="Not tracked" className={`mt-1 ${field}`} />
                  </label>
                  <input type="hidden" name={`stockWas:${product.id}`} value={product.stock ?? ""} />
                </div>
              </li>
            );
          })}
        </ul>
        {products.length === 0 && <p className="py-8 text-center">No products yet. Add your first one.</p>}
        <div className="sticky bottom-0 mt-3 flex flex-col gap-2 bg-[#fffafa] py-3">
          <Status state={state} />
          <button type="submit" disabled={pending} className={button}>{pending ? "Saving…" : "Save prices and stock"}</button>
        </div>
      </form>
    </>
  );
}
