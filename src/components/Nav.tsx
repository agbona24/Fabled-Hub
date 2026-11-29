"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { cartStore, parseCartKey } from "@/lib/store";
import { useProducts } from "./ProductsProvider";
import { CartIcon, HeartIcon, HomeIcon, SearchIcon } from "./icons";

const tabs = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/shop", label: "Shop", Icon: SearchIcon },
  { href: "/saved", label: "Saved", Icon: HeartIcon },
  { href: "/cart", label: "Cart", Icon: CartIcon },
];

export function NavLinks() {
  const section = useSelectedLayoutSegment();
  // Ignores cart items that have since been removed from the shop.
  const ids = new Set(useProducts().map((product) => product.id));
  const count = Object.entries(cartStore.use()).reduce((sum, [key, quantity]) => sum + (ids.has(parseCartKey(key).id) ? quantity : 0), 0);

  return tabs.map(({ href, label, Icon }) => {
    const active = href === `/${section ?? ""}`;
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`press flex flex-1 flex-col items-center gap-0.5 px-2 py-1 text-[0.7rem] font-semibold transition-colors ${active ? "text-plum" : "text-neutral-500"}`}
      >
        <span className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors duration-300 ${active ? "bg-blush" : ""}`}>
          <Icon className="size-6" />
          {href === "/cart" && count > 0 && (
            <span key={count} className="pop absolute -top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-xs font-bold text-white">
              {count}
              <span className="sr-only"> items</span>
            </span>
          )}
        </span>
        {label}
      </Link>
    );
  });
}

// Bottom tab bar on phones. Product screens show a buy bar there instead.
export function TabBar() {
  const section = useSelectedLayoutSegment();
  if (section === "product" || section === "admin") return null;
  return (
    <nav aria-label="Main" style={{ viewTransitionName: "tab-bar" }} className="fixed inset-x-0 bottom-0 z-20 flex border-t border-blush bg-white/95 px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">
      <NavLinks />
    </nav>
  );
}
