import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { OrderBadge } from "@/components/admin/OrderBadge";
import { Pager } from "@/components/admin/Pager";
import { field } from "@/components/admin/ui";
import { formatNaira } from "@/lib/data";
import { formatDate, ORDER_STATUSES, PAGE_SIZE, pageNumber } from "@/lib/orders";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { countOrders, readOrders } from "@/lib/server/orders";

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

async function Orders({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  await requireAdmin("/admin/orders");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const status = ORDER_STATUSES.find((s) => s === params.status);
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const result = await countOrders({ status, search })
    .then(async (total) => {
      const page = pageNumber(params.page, total);
      return { total, page, orders: await readOrders({ status, search, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }) };
    })
    .catch((error) => {
      console.error(error);
      return null;
    });
  if (!result) return <DatabaseNotice problem="failed" />;
  const { orders, total, page } = result;
  return (
    <>
      <Form action="/admin/orders" className="mb-3 flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input key={search} type="search" name="q" defaultValue={search} placeholder="Name, phone or order number" aria-label="Search orders" className={field} />
        <button type="submit" className="press rounded-full bg-plum px-5 text-sm font-semibold text-white">Search</button>
      </Form>
      <nav aria-label="Order status" className="mb-4 flex flex-wrap gap-2">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link key={s ?? "all"} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} aria-current={s === status ? "page" : undefined} className={`press grid min-h-11 place-items-center rounded-full px-4 text-sm font-semibold capitalize ${s === status ? "bg-plum text-white" : "bg-blush text-plum"}`}>
            {s ?? "All"}
          </Link>
        ))}
      </nav>
      {orders.length === 0 && <p className="py-8 text-center">No orders found.</p>}
      {total > 0 && <p className="mb-2 text-sm text-neutral-600">{total} order{total === 1 ? "" : "s"}</p>}
      {orders.length > 0 && (
        // A plain link, because this downloads a file rather than opening a screen.
        <a href={`/admin/orders/export${status ? `?status=${status}` : ""}`} download className="mb-1 inline-flex min-h-11 items-center text-sm font-semibold text-plum underline">
          Download {status ?? "all"} orders (Excel / CSV)
        </a>
      )}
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
                <span className="ml-auto text-right">
                  <b className="block text-plum">{order.total === null ? "To be confirmed" : formatNaira(order.total)}</b>
                  {order.paid && <span className="text-xs font-bold text-green-700">Paid</span>}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Pager path="/admin/orders" params={{ status, q: search }} page={page} total={total} />
    </>
  );
}

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Orders</h1>
      <Suspense fallback={<p>Loading orders…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}
