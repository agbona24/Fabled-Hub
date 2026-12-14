"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories, formatNaira, shopPath } from "@/lib/data";
import { searchPanel } from "@/lib/ui";
import { useProducts } from "./ProductsProvider";
import { ArrowIcon, CloseIcon, SearchIcon } from "./icons";

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Search from anywhere, with product and category suggestions as you type.
export function SearchDialog() {
  const open = searchPanel.use();
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const products = useProducts();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const words = normalise(query).split(" ").filter(Boolean);
  const matches = (text: string) => words.every((word) => normalise(text).includes(word));
  const sections = categories.flatMap((c) => [
    { name: c.name, href: shopPath(c.id), text: c.name },
    ...(c.types ?? []).map((t) => ({ name: `${t.name} · ${c.name}`, href: shopPath(c.id, t.id), text: `${t.name} ${c.name}` })),
  ]);
  const productHits = words.length
    ? products.filter((p) => matches(`${p.name} ${categories.find((c) => c.id === p.category)?.name ?? ""} ${p.type ?? ""}`)).slice(0, 6)
    : [];
  const sectionHits = words.length ? sections.filter((s) => matches(s.text)).slice(0, 4) : [];

  const close = () => dialog.current?.close();
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    close();
    router.push(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
  };

  return (
    <dialog
      ref={dialog}
      onClose={() => searchPanel.set(false)}
      onClick={(e) => e.target === e.currentTarget && close()}
      aria-label="Search the shop"
      className="sheet m-0 h-dvh w-full bg-transparent p-0 md:mx-auto md:mt-[8vh] md:h-auto md:max-w-2xl"
    >
      <div className="flex min-h-full flex-col bg-ivory px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 md:min-h-0 md:rounded-3xl md:p-6 md:shadow-2xl">
        <form onSubmit={submit} className="flex items-center gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <SearchIcon className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-plum/60" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dresses, pyjamas, gym sets…"
              enterKeyHint="search"
              className="w-full rounded-full border border-rose bg-white py-3.5 pr-4 pl-12 text-base outline-none transition focus:border-plum focus:ring-4 focus:ring-rose/40"
            />
          </label>
          <button type="button" onClick={close} aria-label="Close search" className="press grid size-11 shrink-0 place-items-center rounded-full text-plum hover:bg-blush">
            <CloseIcon className="size-6" />
          </button>
        </form>

        <div aria-live="polite" className="mt-5 flex flex-col gap-6">
          {words.length === 0 ? (
            <section>
              <h2 className="eyebrow mb-3 text-burgundy">Browse collections</h2>
              <ul className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={shopPath(c.id)} onClick={close} className="press block rounded-full border border-rose bg-white px-4 py-2 text-sm font-medium text-plum hover:border-plum">{c.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <>
              {sectionHits.length > 0 && (
                <section>
                  <h2 className="eyebrow mb-2 text-burgundy">Collections</h2>
                  <ul className="flex flex-wrap gap-2">
                    {sectionHits.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} onClick={close} className="press block rounded-full bg-blush px-4 py-2 text-sm font-medium text-plum">{s.name}</Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section>
                <h2 className="eyebrow mb-2 text-burgundy">Products</h2>
                {productHits.length > 0 ? (
                  <ul className="flex flex-col">
                    {productHits.map((p) => (
                      <li key={p.id}>
                        <Link href={`/product/${p.id}`} onClick={close} className="press flex items-center gap-3 rounded-2xl p-2 hover:bg-blush/60">
                          <span className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-blush">
                            <Image src={p.image} alt="" fill sizes="48px" className="object-cover object-top" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{p.name}</span>
                            <span className="text-sm text-plum">{p.price ? formatNaira(p.price) : "Price on request"}{p.stock === 0 ? " · Out of stock" : ""}</span>
                          </span>
                          <ArrowIcon className="size-4 shrink-0 text-plum/50" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-2 text-sm text-neutral-600">No products match “{query.trim()}”. Try another word or browse a collection.</p>
                )}
              </section>
              {productHits.length > 0 && (
                <button type="submit" onClick={submit} className="press flex w-fit items-center gap-1.5 text-sm font-semibold text-burgundy">
                  See all results <ArrowIcon className="size-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
