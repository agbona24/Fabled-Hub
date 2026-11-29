"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { savePrices, setVisibility } from "@/app/admin/actions";
import { categories } from "@/lib/data";
import type { AdminProduct } from "@/lib/server/products";
import { button, field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

// A link such as ?show=low opens the list already filtered.
export function PriceTable({ products }: { products: AdminProduct[] }) {
  const asked = useSearchParams().get("show") === "low" ? "low" : "";
  return <Table key={asked} products={products} initialShow={asked} />;
}

function Table({ products, initialShow }: { products: AdminProduct[]; initialShow: string }) {
  const { state, pending, onSubmit } = useAdminForm(savePrices);
  const [query, setQuery] = useState("");
  const visibility = useAdminForm(setVisibility);
  // True while a price or stock box has been edited and not yet saved.
  const [unsaved, setUnsaved] = useState(false);
  const [savedAt, setSavedAt] = useState(state.done);
  if (state.done && state.done !== savedAt) {
    setSavedAt(state.done);
    setUnsaved(false);
  }
  // Asks before a refresh or closing the tab would lose the edits.
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
  const [category, setCategory] = useState("");
  const [show, setShow] = useState(initialShow);
  const shown = (product: AdminProduct) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!category || product.category === category) &&
    (!show || (show === "hidden" ? product.hidden : product.stock !== undefined && product.stock <= 3));

  const toggle = (product: AdminProduct) => {
    const data = new FormData();
    data.set("id", product.id);
    data.set("hidden", product.hidden ? "0" : "1");
    visibility.submit(data);
  };

  return (
    <>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" aria-label="Search products" className={`mb-3 ${field}`} />
      <p className="mb-3 text-xs text-neutral-600">To put an item on <b>Sale</b>, set an old price higher than its price. Products you add appear under <b>New Arrivals</b> for 30 days.</p>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className={field}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={show} onChange={(e) => setShow(e.target.value)} aria-label="Show" className={field}>
          <option value="">All products</option>
          <option value="low">Low or out of stock</option>
          <option value="hidden">Hidden from shop</option>
        </select>
      </div>
      <p aria-live="polite" className="mb-2 text-sm text-neutral-600">{products.filter(shown).length} of {products.length} products</p>
      <Status state={visibility.state} />
      <form onSubmit={onSubmit} onInput={() => setUnsaved(true)}>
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
                  <div className="flex shrink-0 flex-col items-stretch gap-1.5 text-center text-sm font-semibold text-plum">
                    <Link href={`/admin/products/${product.id}`} className="press grid min-h-11 place-items-center rounded-full border border-plum px-4">Edit</Link>
                    <button type="button" disabled={visibility.pending} onClick={() => toggle(product)} aria-label={`${product.hidden ? "Show" : "Hide"} ${product.name}`} className="press min-h-11 rounded-full bg-blush px-4 disabled:opacity-60">{product.hidden ? "Show" : "Hide"}</button>
                  </div>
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
          {unsaved && <p role="status" className="text-center text-sm font-semibold text-amber-700">You have unsaved changes.</p>}
          <Status state={state} />
          <button type="submit" disabled={pending} className={button}>{pending ? "Saving…" : "Save prices and stock"}</button>
        </div>
      </form>
    </>
  );
}
