"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { categories, collections, formatNaira, shopPath, sizesFor, type Product } from "@/lib/data";
import { ProductGrid } from "./ProductCard";
import { useWhatsApp } from "./SettingsProvider";
import { useProducts } from "./ProductsProvider";
import { ChevronIcon, SearchIcon } from "./icons";

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const sorts: { id: string; name: string; compare?: (a: Product, b: Product) => number }[] = [
  { id: "", name: "Featured" },
  { id: "new", name: "Newest", compare: (a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) },
  { id: "low", name: "Price: low to high", compare: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) },
  { id: "high", name: "Price: high to low", compare: (a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity) },
];

// Price limits that actually split the products on show, e.g. "Under ₦15,000".
function priceSteps(products: Product[]) {
  const prices = products.map((p) => p.price).filter((p): p is number => Boolean(p));
  return [5000, 10000, 15000, 20000, 30000, 50000, 100000].filter((step) => prices.some((p) => p < step) && prices.some((p) => p >= step));
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <div className={`relative shrink-0 rounded-full border text-sm font-medium transition-colors ${value ? "border-plum bg-plum text-white" : "border-rose bg-white text-plum"}`}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="appearance-none bg-transparent py-2 pr-8 pl-4 outline-none">
        {children}
      </select>
      <ChevronIcon className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2" />
    </div>
  );
}

// A search started from the search panel arrives as ?q=… It is read in its own small
// boundary so the product grid itself can still be built ahead of time for search engines.
function UrlQuery({ onQuery }: { onQuery: (query: string) => void }) {
  const q = useSearchParams().get("q");
  useEffect(() => {
    if (q !== null) onQuery(q);
  }, [q, onQuery]);
  return null;
}

// "selected" is a category or collection id; both are empty on the main shop page.
export function ShopBrowser({ selected = "", selectedType = "" }: { selected?: string; selectedType?: string }) {
  const whatsappLink = useWhatsApp();
  const products = useProducts();
  const [query, setQuery] = useState("");
  const [size, setSize] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("");
  const [inStock, setInStock] = useState(false);


  const category = categories.find((c) => c.id === selected);
  const type = category?.types?.find((t) => t.id === selectedType);
  const collection = collections.find((c) => c.id === selected);
  const groupName = type?.name ?? category?.name ?? collection?.name;

  const words = normalise(query).split(" ").filter(Boolean);
  const inSection = products.filter((p) => (!category || p.category === category.id) && (!collection || collection.includes(p)) && (!type || p.type === type.id));
  const searched = inSection.filter((p) => {
    const text = normalise(`${p.name} ${categories.find((c) => c.id === p.category)?.name ?? ""} ${p.type ?? ""}`);
    return words.every((word) => text.includes(word));
  });
  const sizeOptions = [...new Set(searched.flatMap(sizesFor))];
  const steps = priceSteps(searched);
  const filtered = searched.filter(
    (p) =>
      (!size || sizesFor(p).includes(size)) &&
      (!maxPrice || (p.price !== undefined && p.price < Number(maxPrice))) &&
      (!inStock || p.stock !== 0),
  );
  const compare = sorts.find((s) => s.id === sort)?.compare;
  const visible = compare ? [...filtered].sort(compare) : filtered;
  const filtering = Boolean(size || maxPrice || inStock);
  const clearFilters = () => {
    setSize("");
    setMaxPrice("");
    setInStock(false);
  };

  // Keep the selected category chip in view.
  const chipRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2 });
  }, [selected]);

  // New Arrivals and Sale are offered only while they contain something.
  const chips = [{ id: "", name: "All" }, ...collections.filter((c) => products.some(c.includes) || c.id === selected), ...categories];

  return (
    <>
      <Suspense fallback={null}>
        <UrlQuery onQuery={setQuery} />
      </Suspense>
      <label className="relative block">
        <span className="sr-only">Search products</span>
        <SearchIcon className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-neutral-500" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full rounded-full border border-rose bg-white py-3 pr-4 pl-12 md:max-w-md text-base outline-none transition focus:border-plum focus:ring-4 focus:ring-rose/50" />
      </label>

      {/* Real links, so search engines can find every category. */}
      <nav ref={chipRow} aria-label="Categories" className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4 py-3">
        {chips.map((chip) => {
          const active = selected === chip.id;
          return (
            <Link
              key={chip.id}
              href={shopPath(chip.id)}
              replace
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={`press shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "bg-plum text-white" : "bg-blush text-plum hover:bg-rose/60"}`}
            >
              {chip.name}
            </Link>
          );
        })}
      </nav>

      {category?.types && (
        <nav aria-label={`${category.name} types`} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
          {[{ id: "", name: "All" }, ...category.types].map((item) => {
            const active = (type?.id ?? "") === item.id;
            return (
              <Link
                key={item.id}
                href={shopPath(category.id, item.id)}
                replace
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={`press shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${active ? "border-plum bg-plum text-white" : "border-rose bg-white text-plum"}`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      )}

      {searched.length > 0 && (
        <div className="no-scrollbar -mx-4 mb-5 flex items-center gap-2 overflow-x-auto px-4 pb-1">
          <Select label="Sort" value={sort} onChange={setSort}>
            {sorts.map((s) => <option key={s.id} value={s.id}>{s.id ? s.name : "Sort: Featured"}</option>)}
          </Select>
          {sizeOptions.length > 0 && (
            <Select label="Size" value={size} onChange={setSize}>
              <option value="">All sizes</option>
              {sizeOptions.map((s) => <option key={s} value={s}>Size {s}</option>)}
            </Select>
          )}
          {steps.length > 0 && (
            <Select label="Price" value={maxPrice} onChange={setMaxPrice}>
              <option value="">Any price</option>
              {steps.map((step) => <option key={step} value={step}>Under {formatNaira(step)}</option>)}
            </Select>
          )}
          {searched.some((p) => p.stock === 0) && (
            <button type="button" aria-pressed={inStock} onClick={() => setInStock(!inStock)} className={`press shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${inStock ? "border-plum bg-plum text-white" : "border-rose bg-white text-plum"}`}>
              In stock only
            </button>
          )}
          <span className="ml-auto shrink-0 pl-2 text-xs text-neutral-500">{visible.length} {visible.length === 1 ? "piece" : "pieces"}</span>
        </div>
      )}

      <h2 className="sr-only">Products</h2>
      {visible.length > 0 ? (
        <ProductGrid products={visible} eager={2} />
      ) : filtering && searched.length > 0 ? (
        <p className="py-10 text-center">
          Nothing matches these filters.{" "}
          <button type="button" onClick={clearFilters} className="font-semibold text-plum underline">Clear filters</button>
        </p>
      ) : query ? (
        <p className="py-10 text-center">No products match your search.</p>
      ) : (
        <p className="py-10 text-center">
          {groupName ?? "New items"} coming soon.{" "}
          <a href={whatsappLink(`Hello Fabled Hub, what ${groupName?.toLowerCase() ?? "items"} do you have?`)} target="_blank" rel="noopener noreferrer" className="font-semibold text-plum underline">Ask us on WhatsApp</a>
        </p>
      )}
    </>
  );
}
