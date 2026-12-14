"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment, useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useState } from "react";
import { categories, shopPath } from "@/lib/data";
import { searchPanel } from "@/lib/ui";
import { Badge, useCounts } from "./Nav";
import { BackIcon, CartIcon, HeartIcon, SearchIcon } from "./icons";

export function Header() {
  // The first part of the address ("shop", "cart"…); null on the home page. On the live
  // server the home page's full address is not reliably "/", so it is not used here.
  const section = useSelectedLayoutSegment();
  const segments = useSelectedLayoutSegments();
  const router = useRouter();
  const counts = useCounts();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (section === "admin") return null;

  const goBack = () => {
    // Visitors who opened a shared link have no history, so send them to the shop.
    if (window.history.length > 1) router.back();
    else router.push("/shop", { transitionTypes: ["nav-back"] });
  };

  const currentCategory = section === "shop" ? segments[1] : undefined;
  const links = [
    { href: "/", label: "Home", active: section === null },
    { href: "/shop", label: "Shop", active: section === "shop" && !currentCategory },
  ];
  const iconClass = "press relative grid size-10 place-items-center rounded-full text-plum transition-colors hover:bg-blush";

  return (
    <header style={{ viewTransitionName: "site-header" }} className={`sticky top-0 z-20 bg-ivory/90 pt-[env(safe-area-inset-top)] backdrop-blur-lg transition-shadow duration-300 ${scrolled ? "shadow-[0_1px_0_var(--color-sand),0_8px_24px_-18px_rgb(77_18_57/0.45)]" : "shadow-[0_1px_0_var(--color-sand)]"}`}>
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-3 py-2 md:px-6 md:py-3">
        <div className="flex items-center gap-1">
          {section !== null && (
            <button type="button" onClick={goBack} aria-label="Go back" className="press -ml-1 grid size-10 place-items-center rounded-full md:hidden">
              <BackIcon className="size-6" />
            </button>
          )}
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={link.active ? "page" : undefined} className={`eyebrow border-b py-1 transition-colors ${link.active ? "border-burgundy text-burgundy" : "border-transparent text-ink/70 hover:text-burgundy"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link href="/" className="flex flex-col items-center leading-none" aria-label="Fabled Hub home">
          <span className="font-serif text-[1.7rem] font-semibold tracking-wide whitespace-nowrap text-plum md:text-[2.1rem]">Fabled Hub</span>
          <span className="mt-1 text-[0.55rem] font-semibold tracking-[0.32em] whitespace-nowrap text-burgundy/80 uppercase md:text-[0.6rem]">Fashion · Comfort · Confidence</span>
        </Link>

        <div className="flex items-center justify-end gap-0.5 md:gap-1.5">
          <button type="button" onClick={() => searchPanel.set(true)} aria-label="Search" className={iconClass}>
            <SearchIcon className="size-[1.35rem]" />
          </button>
          <Link href="/saved" aria-label="Saved items" className={`${iconClass} max-md:hidden`}>
            <HeartIcon className="size-[1.35rem]" />
            <Badge count={counts.saved} label="saved" />
          </Link>
          <Link href="/cart" aria-label="Cart" className={iconClass}>
            <CartIcon className="size-[1.35rem]" />
            <Badge count={counts.cart} label="items in cart" />
          </Link>
        </div>
      </div>

      {/* Category links on larger screens. Phones use the chips on the shop screen. */}
      <nav aria-label="Categories" className="hidden border-t border-sand/70 md:block">
        <ul className="mx-auto flex max-w-7xl justify-center gap-8 px-6 py-2.5">
          {categories.map((category) => {
            const active = currentCategory === category.id;
            return (
              <li key={category.id}>
                <Link href={shopPath(category.id)} aria-current={active ? "page" : undefined} className={`text-[0.8rem] font-medium tracking-wide transition-colors ${active ? "text-burgundy underline decoration-rose underline-offset-[6px]" : "text-ink/75 hover:text-burgundy"}`}>
                  {category.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
