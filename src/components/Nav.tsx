"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { cartStore, parseCartKey, wishlistStore } from "@/lib/store";
import { searchPanel } from "@/lib/ui";
import { useProducts } from "./ProductsProvider";
import { CartIcon, HeartIcon, HomeIcon, SearchIcon } from "./icons";

const GridIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true" className={className}>
    <path d="M5 8h14l1 13H4z" />
    <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
  </svg>
);

// Items in the cart and saved items, ignoring products that have since left the shop.
export function useCounts() {
  const ids = new Set(useProducts().map((product) => product.id));
  const cart = Object.entries(cartStore.use()).reduce((sum, [key, quantity]) => sum + (ids.has(parseCartKey(key).id) ? quantity : 0), 0);
  const saved = wishlistStore.use().filter((id) => ids.has(id)).length;
  return { cart, saved };
}

export function Badge({ count, label }: { count: number; label: string }) {
  if (count <= 0) return null;
  return (
    <span key={count} className="pop absolute -top-1 -right-1 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-burgundy px-1 text-[0.65rem] font-bold text-white">
      {count}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

// Bottom tab bar on phones. Product screens show a buy bar there instead.
export function TabBar() {
  const section = useSelectedLayoutSegment();
  const counts = useCounts();
  if (section === "product" || section === "admin") return null;

  const tabs = [
    { href: "/", label: "Home", Icon: HomeIcon, active: section === null },
    { href: "/shop", label: "Shop", Icon: GridIcon, active: section === "shop" },
    { label: "Search", Icon: SearchIcon },
    { href: "/saved", label: "Saved", Icon: HeartIcon, active: section === "saved", count: counts.saved, unit: "saved" },
    { href: "/cart", label: "Cart", Icon: CartIcon, active: section === "cart", count: counts.cart, unit: "items" },
  ];

  return (
    <nav aria-label="Main" style={{ viewTransitionName: "tab-bar" }} className="fixed inset-x-0 bottom-0 z-20 flex border-t border-sand bg-ivory/95 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">
      {tabs.map(({ href, label, Icon, active, count = 0, unit = "" }) => {
        const inner = (
          <>
            <span className="relative grid size-7 place-items-center">
              <Icon className="size-[1.4rem]" />
              <Badge count={count} label={unit} />
            </span>
            {label}
          </>
        );
        const className = `press flex flex-1 flex-col items-center gap-0.5 py-1 text-[0.68rem] font-semibold tracking-wide ${active ? "text-burgundy" : "text-neutral-500"}`;
        return href ? (
          <Link key={label} href={href} aria-current={active ? "page" : undefined} className={className}>{inner}</Link>
        ) : (
          <button key={label} type="button" onClick={() => searchPanel.set(true)} className={className}>{inner}</button>
        );
      })}
    </nav>
  );
}
