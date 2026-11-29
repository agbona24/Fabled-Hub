"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { NavLinks } from "./Nav";
import { BackIcon, BagIcon, SearchIcon } from "./icons";

export function Header() {
  // The first part of the address ("shop", "cart"…); null on the home page. On the live
  // server the home page's full address is not reliably "/", so it is not used here.
  const section = useSelectedLayoutSegment();
  const router = useRouter();

  if (section === "admin") return null;

  const goBack = () => {
    // Visitors who opened a shared link have no history, so send them to the shop.
    if (window.history.length > 1) router.back();
    else router.push("/shop", { transitionTypes: ["nav-back"] });
  };

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-20 border-b border-blush bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
      <div className="mx-auto grid max-w-6xl grid-cols-[2.5rem_1fr_2.5rem] items-center px-4 py-2 md:grid-cols-[1fr_auto_1fr]">
        <div>
          {section !== null && (
            <button type="button" onClick={goBack} aria-label="Go back" className="press -ml-1 grid size-10 place-items-center rounded-full">
              <BackIcon className="size-7" />
            </button>
          )}
        </div>
        <Link href="/" className="flex flex-col items-center">
          <span className="flex items-center gap-1.5 border-b border-rose px-1 font-serif text-2xl whitespace-nowrap text-plum">
            <BagIcon className="size-6" />
            Fabled Hub
          </span>
          <span className="mt-0.5 text-[0.65rem] whitespace-nowrap">Fashion • Comfort • Confidence</span>
        </Link>
        <div className="flex justify-end">
          <Link href="/shop" aria-label="Search" className="press grid size-10 place-items-center rounded-full md:hidden">
            <SearchIcon className="size-7" />
          </Link>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            <NavLinks />
          </nav>
        </div>
      </div>
    </header>
  );
}
