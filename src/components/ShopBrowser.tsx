"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { categories, collections } from "@/lib/data";
import { ProductGrid } from "./ProductCard";
import { useWhatsApp } from "./SettingsProvider";
import { useProducts } from "./ProductsProvider";
import { SearchIcon } from "./icons";

export function ShopBrowser() {
  const whatsappLink = useWhatsApp();
  const router = useRouter();
  const products = useProducts();
  const params = useSearchParams();
  const selected = params.get("category");
  const selectedType = params.get("type");
  const [query, setQuery] = useState("");
  const category = categories.find((c) => c.id === selected);
  const type = category?.types?.find((t) => t.id === selectedType);
  const collection = collections.find((c) => c.id === selected);
  const groupName = type?.name ?? category?.name ?? collection?.name;

  const visible = products.filter(
    (p) => (!category || p.category === category.id) && (!collection || collection.includes(p)) && (!type || p.type === type.id) && p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  // Keep the selected category chip in view.
  const chipRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [selected]);

  // New Arrivals and Sale are offered only while they contain something.
  const chips = [{ id: "", name: "All" }, ...collections.filter((c) => products.some(c.includes) || c.id === selected), ...categories];

  return (
    <>
      <label className="relative block">
        <span className="sr-only">Search products</span>
        <SearchIcon className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-neutral-500" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full rounded-full border border-rose bg-white py-3 pr-4 pl-12 text-base outline-none transition focus:border-plum focus:ring-4 focus:ring-rose/50" />
      </label>

      <div ref={chipRow} role="group" aria-label="Categories" className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 py-3">
        {chips.map((chip) => {
          const active = (category?.id ?? collection?.id ?? "") === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active}
              onClick={() => router.replace(chip.id ? `/shop?category=${chip.id}` : "/shop", { scroll: false })}
              className={`press shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "bg-plum text-white" : "bg-blush text-plum"}`}
            >
              {chip.name}
            </button>
          );
        })}
      </div>

      {category?.types && (
        <div role="group" aria-label={`${category.name} types`} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
          {[{ id: "", name: "All" }, ...category.types].map((item) => {
            const active = (type?.id ?? "") === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => router.replace(`/shop?category=${category.id}${item.id ? `&type=${item.id}` : ""}`, { scroll: false })}
                className={`press shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${active ? "border-plum bg-plum text-white" : "border-rose bg-white text-plum"}`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      )}

      <ViewTransition key={`${category?.id ?? collection?.id ?? "all"}-${type?.id ?? ""}`} enter="page" default="none">
        <div>
          {visible.length > 0 ? (
            <ProductGrid products={visible} />
          ) : query ? (
            <p className="py-10 text-center">No products match your search.</p>
          ) : (
            <p className="py-10 text-center">
              {groupName ?? "New items"} coming soon.{" "}
              <a href={whatsappLink(`Hello Fabled Hub, what ${groupName?.toLowerCase() ?? "items"} do you have?`)} target="_blank" rel="noopener noreferrer" className="font-semibold text-plum underline">Ask us on WhatsApp</a>
            </p>
          )}
        </div>
      </ViewTransition>
    </>
  );
}
