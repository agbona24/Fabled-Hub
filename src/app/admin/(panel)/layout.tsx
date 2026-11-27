import Link from "next/link";
import { logout } from "@/app/admin/actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="mb-5 flex items-center justify-between gap-3 border-b border-blush pb-3">
        <nav aria-label="Admin" className="flex items-center gap-4 font-serif text-xl text-plum">
          <Link href="/admin">Products</Link>
          <Link href="/admin/orders">Orders</Link>
        </nav>
        <div className="flex items-center gap-3 text-sm font-semibold text-plum">
          <Link href="/">View shop</Link>
          <form action={logout}>
            <button type="submit" className="press rounded-full bg-blush px-4 py-2">Sign out</button>
          </form>
        </div>
      </header>
      {children}
    </>
  );
}
