"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { logout } from "@/app/admin/actions";
import { CartIcon, CloseIcon, ExternalIcon, GridIcon, MenuIcon, PlusIcon, SettingsIcon, TagIcon, UsersIcon } from "../icons";

const links = [
  { href: "/admin", label: "Dashboard", Icon: GridIcon },
  { href: "/admin/orders", label: "Orders", Icon: CartIcon },
  { href: "/admin/products", label: "Products", Icon: TagIcon },
  { href: "/admin/products/new", label: "Add product", Icon: PlusIcon },
  { href: "/admin/customers", label: "Customers", Icon: UsersIcon },
  { href: "/admin/settings", label: "Settings", Icon: SettingsIcon },
];

const row = "press flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold";

function Menu({ active, badge, onPick }: { active?: string; badge?: React.ReactNode; onPick?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-1 overflow-y-auto bg-plum p-3 text-white">
      <p className="px-3 py-3 font-serif text-2xl">Fabled Hub</p>
      <nav aria-label="Admin" className="flex flex-col gap-1">
        {links.map(({ href, label, Icon }) => (
          <Link key={href} href={href} onClick={onPick} aria-current={active === href ? "page" : undefined} className={`${row} ${active === href ? "bg-white text-plum" : "hover:bg-white/10"}`}>
            <Icon className="size-5 shrink-0" />
            {label}
            {href === "/admin/orders" && badge}
          </Link>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-white/20 pt-3">
        <Link href="/" onClick={onPick} className={`${row} hover:bg-white/10`}>
          <ExternalIcon className="size-5" />
          View shop
        </Link>
        <form action={logout}>
          <button type="submit" className={`${row} hover:bg-white/10`}>
            <CloseIcon className="size-5" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

// A fixed sidebar on computers. On phones it slides in from the Menu button.
// "pathname" is empty while the address is still loading.
export function Sidebar({ pathname = "", badge }: { pathname?: string; badge?: React.ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  // The longest matching link, so "Add product" wins over "Products".
  const active = links
    .filter(({ href }) => pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const title = links.find((l) => l.href === active)?.label ?? "Admin";
  const close = () => drawer.current?.close();

  return (
    <div className="print:hidden">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 md:block">
        <Menu active={active} badge={badge} />
      </aside>
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-plum px-3 pt-[env(safe-area-inset-top)] text-white md:hidden">
        <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Open menu" aria-haspopup="dialog" className="press grid size-12 place-items-center">
          <MenuIcon className="size-7" />
        </button>
        <span className="font-serif text-xl">{title}</span>
        <span className="ml-auto flex">{badge}</span>
      </header>
      <dialog
        ref={drawer}
        aria-label="Admin menu"
        // A tap outside the panel lands on the dialog itself.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="admin-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] p-0 backdrop:bg-black/40 md:hidden"
      >
        <Menu active={active} badge={badge} onPick={close} />
      </dialog>
    </div>
  );
}

export function AdminNav({ badge }: { badge?: React.ReactNode }) {
  return <Sidebar pathname={usePathname()} badge={badge} />;
}
