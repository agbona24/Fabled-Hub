import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { OrderBadge } from "@/components/admin/OrderBadge";
import { formatNaira } from "@/lib/data";
import { formatDate } from "@/lib/orders";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readOrders } from "@/lib/server/orders";

async function Orders() {
  await requireAdmin("/admin/orders");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const orders = await readOrders().catch((error) => {
    console.error(error);
    return null;
  });
  if (!orders) return <DatabaseNotice problem="failed" />;
  if (orders.length === 0) return <p className="py-8 text-center">No orders yet.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/admin/orders/${order.id}`} className="press block rounded-2xl bg-white p-3 shadow-sm">
            <span className="flex items-center justify-between gap-2">
              <b>FH-{order.id}</b>
              <OrderBadge status={order.status} />
            </span>
            <span className="mt-1 block text-sm">{order.customer.name} · {order.customer.phone}</span>
            <span className="block text-xs text-neutral-500">{formatDate(order.createdAt)}</span>
            <span className="mt-2 flex items-center gap-2">
              {order.lines.slice(0, 4).map((line, i) => (
                <span key={i} className="relative h-14 w-11 overflow-hidden rounded-lg bg-blush">
                  <Image src={line.image} alt={line.name} fill sizes="44px" className="object-contain" />
                </span>
              ))}
              <b className="ml-auto text-plum">{order.total === null ? "To be confirmed" : formatNaira(order.total)}</b>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function OrdersPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Orders</h1>
      <Suspense fallback={<p>Loading orders…</p>}>
        <Orders />
      </Suspense>
    </>
  );
}
