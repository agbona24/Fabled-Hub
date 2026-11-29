import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { OrderBadge } from "@/components/admin/OrderBadge";
import { summarise } from "@/lib/admin-stats";
import { formatNaira } from "@/lib/data";
import { formatDate } from "@/lib/orders";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readOrders } from "@/lib/server/orders";
import { readAllProducts } from "@/lib/server/products";

const card = "rounded-2xl bg-white p-4 shadow-sm";
const heading = "mb-3 font-bold text-plum";

async function Dashboard() {
  await requireAdmin("/admin");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const data = await Promise.all([readOrders({ limit: 5000 }), readAllProducts()]).catch((error) => {
    console.error(error);
    return null;
  });
  if (!data) return <DatabaseNotice problem="failed" />;
  const [orders, products] = data;
  const { periods, chart, topProducts } = summarise(orders);
  const low = products.filter((p) => p.stock !== undefined && p.stock <= 3).sort((a, b) => a.stock! - b.stock!);
  const tasks = [
    { label: "New orders", value: orders.filter((o) => o.status === "new").length, href: "/admin/orders?status=new" },
    { label: "To deliver", value: orders.filter((o) => o.status === "confirmed").length, href: "/admin/orders?status=confirmed" },
    { label: "Out of stock", value: products.filter((p) => p.stock === 0).length, href: "/admin/products?show=low" },
    { label: "Products", value: products.length, href: "/admin/products" },
  ];
  const most = Math.max(1, ...chart.map((d) => d.count));

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-3 sm:grid-cols-3">
        {periods.map(({ label, total, count }) => (
          <li key={label} className="rounded-2xl bg-plum p-4 text-white shadow-sm">
            <p className="text-xs font-semibold text-rose">{label}</p>
            <p className="text-2xl font-bold">{formatNaira(total)}</p>
            <p className="text-xs">{count} order{count === 1 ? "" : "s"}</p>
          </li>
        ))}
      </ul>
      <p className="-mt-2 text-xs text-neutral-500">Sales count confirmed and delivered orders, by the day they were placed. Delivery fees are not included.</p>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tasks.map(({ label, value, href }) => (
          <li key={label}>
            <Link href={href} className={`press block text-center ${card} ${value > 0 && label === "New orders" ? "!bg-rose" : ""}`}>
              <b className="block text-2xl text-plum">{value}</b>
              <span className="text-xs font-semibold">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className={card}>
        <h2 className={heading}>Orders in the last 14 days</h2>
        <ol className="flex h-36 items-end gap-1">
          {chart.map(({ label, count }) => (
            <li key={label} title={`${label}: ${count}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[0.65rem] font-semibold text-plum">{count || ""}</span>
              <span className={`w-full rounded-t ${count ? "bg-plum" : "bg-blush"}`} style={{ height: `${Math.max(2, (count / most) * 80)}%` }} />
              <span className="sr-only">{label}: {count} orders</span>
            </li>
          ))}
        </ol>
        <p aria-hidden="true" className="mt-1 flex justify-between text-xs text-neutral-500">
          <span>{chart[0].label}</span>
          <span>Today</span>
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <h2 className={heading}>Best sellers (30 days)</h2>
          {topProducts.length === 0 && <p className="text-sm text-neutral-500">No confirmed sales yet.</p>}
          <ul className="flex flex-col gap-2">
            {topProducts.map((item) => (
              <li key={item.name} className="flex items-center gap-3 text-sm">
                <span className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-blush">
                  <Image src={item.image} alt="" fill sizes="36px" className="object-contain" />
                </span>
                <span className="min-w-0 flex-1">{item.name}</span>
                <b className="text-plum">{item.quantity} sold</b>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className={heading}>Restock soon</h2>
          {low.length === 0 && <p className="text-sm text-neutral-500">Nothing is low. Only products with a stock number are checked.</p>}
          <ul className="flex flex-col gap-2">
            {low.slice(0, 6).map((product) => (
              <li key={product.id}>
                <Link href={`/admin/products/${product.id}`} className="press flex items-center gap-3 text-sm">
                  <span className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-blush">
                    <Image src={product.image} alt="" fill sizes="36px" className="object-contain" />
                  </span>
                  <span className="min-w-0 flex-1">{product.name}</span>
                  <b className={product.stock === 0 ? "text-red-600" : "text-amber-700"}>{product.stock === 0 ? "Out" : `${product.stock} left`}</b>
                </Link>
              </li>
            ))}
          </ul>
          {low.length > 6 && <Link href="/admin/products?show=low" className="mt-2 flex min-h-11 items-center text-sm font-semibold text-plum underline">See all {low.length}</Link>}
        </section>
      </div>

      <section className={card}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-plum">Latest orders</h2>
          <Link href="/admin/orders" className="grid min-h-11 place-items-center text-sm font-semibold text-plum underline">All orders</Link>
        </div>
        {orders.length === 0 && <p className="text-sm text-neutral-500">Orders will appear here.</p>}
        <ul className="divide-y divide-blush">
          {orders.slice(0, 5).map((order) => (
            <li key={order.id}>
              <Link href={`/admin/orders/${order.id}`} className="press flex items-center gap-3 py-2.5 text-sm">
                <span className="min-w-0 flex-1">
                  <b>FH-{order.id}</b> · {order.customer.name}
                  <span className="block text-xs text-neutral-500">{formatDate(order.createdAt)}</span>
                </span>
                <span className="font-bold text-plum">{order.total === null ? "TBC" : formatNaira(order.total)}</span>
                <OrderBadge status={order.status} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Dashboard</h1>
      <Suspense fallback={<p>Loading dashboard…</p>}>
        <Dashboard />
      </Suspense>
    </>
  );
}
