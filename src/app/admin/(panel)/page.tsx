import Link from "next/link";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { PriceTable } from "@/components/admin/PriceTable";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { countNewOrders } from "@/lib/server/orders";
import { readAllProducts } from "@/lib/server/products";

async function Products() {
  await requireAdmin("/admin");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const products = await readAllProducts().catch((error) => {
    console.error(error);
    return null;
  });
  if (!products) return <DatabaseNotice problem="failed" />;
  const newOrders = await countNewOrders().catch(() => null);
  const summary = [
    { label: "New orders", value: newOrders ?? "–", href: "/admin/orders?status=new", alert: Boolean(newOrders) },
    { label: "Out of stock", value: products.filter((p) => p.stock === 0).length, alert: products.some((p) => p.stock === 0) },
    { label: "Low stock (1–3)", value: products.filter((p) => p.stock !== undefined && p.stock > 0 && p.stock <= 3).length, alert: false },
  ];
  return (
    <>
      <ul className="mb-5 grid grid-cols-3 gap-2">
        {summary.map(({ label, value, href, alert }) => {
          const card = (
            <span className={`block h-full rounded-2xl p-3 text-center shadow-sm ${alert ? "bg-rose" : "bg-white"}`}>
              <b className="block text-2xl text-plum">{value}</b>
              <span className="text-xs font-semibold">{label}</span>
            </span>
          );
          return <li key={label}>{href ? <Link href={href} className="press block h-full">{card}</Link> : card}</li>;
        })}
      </ul>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="press rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-white">+ Add product</Link>
      </div>
      <PriceTable products={products} />
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p>Loading products…</p>}>
      <Products />
    </Suspense>
  );
}
