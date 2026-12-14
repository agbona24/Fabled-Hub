"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/data";
import { ProductGrid } from "../ProductCard";
import { ArrowIcon } from "../icons";

export type Shelf = { id: string; name: string; note: string; href: string; products: Product[] };

// Trending Now, New Arrivals, Most Loved… as tabs. Each product appears on one shelf only,
// and shelves without products are left out (see the home page).
export function CuratedCollections({ shelves }: { shelves: Shelf[] }) {
  const [selected, setSelected] = useState(shelves[0]?.id);
  const shelf = shelves.find((s) => s.id === selected) ?? shelves[0];
  if (!shelf) return null;

  return (
    <section aria-labelledby="curated-title" className="mx-auto max-w-7xl px-4 py-14 md:px-10 md:py-24">
      <div data-reveal className="flex flex-col items-center text-center">
        <p className="eyebrow text-burgundy">Curated for You</p>
        <h2 id="curated-title" className="mt-3 font-serif text-[clamp(2.3rem,5vw,3.8rem)] leading-none font-semibold text-plum">The Fabled Edit</h2>
      </div>

      <div role="tablist" aria-label="Collections" className="no-scrollbar -mx-4 mt-8 flex justify-start gap-1 overflow-x-auto px-4 sm:justify-center">
        {shelves.map((s) => {
          const active = s.id === shelf.id;
          return (
            <button
              key={s.id}
              role="tab"
              type="button"
              id={`tab-${s.id}`}
              aria-selected={active}
              aria-controls="curated-panel"
              onClick={() => setSelected(s.id)}
              className={`press relative shrink-0 px-4 py-2.5 text-sm font-semibold tracking-wide transition-colors ${active ? "text-plum" : "text-neutral-500 hover:text-plum"}`}
            >
              {s.name}
              <span className={`absolute inset-x-4 -bottom-px h-0.5 origin-center rounded-full bg-burgundy transition-transform duration-500 ease-(--ease-silk) ${active ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          );
        })}
      </div>
      <div className="border-t border-sand" />

      <div id="curated-panel" role="tabpanel" aria-labelledby={`tab-${shelf.id}`} key={shelf.id} className="fade-up mt-6 md:mt-10" style={{ "--delay": "0s" } as React.CSSProperties}>
        <p className="mb-6 text-center text-sm text-neutral-600">{shelf.note}</p>
        <ProductGrid products={shelf.products} morph={false} />
        <div className="mt-10 flex justify-center">
          <Link href={shelf.href} transitionTypes={["nav-forward"]} className="press flex items-center gap-2 rounded-full border border-plum px-7 py-3 text-sm font-semibold text-plum hover:bg-plum hover:text-white">
            View all <ArrowIcon className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
