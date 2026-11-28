import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { field } from "@/components/admin/ui";
import { customersFrom } from "@/lib/admin-stats";
import { formatNaira } from "@/lib/data";
import { formatDate } from "@/lib/orders";
import { whatsappUrl } from "@/lib/phone";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readOrders } from "@/lib/server/orders";

async function Customers({ searchParams }: { searchParams: PageProps<"/admin/customers">["searchParams"] }) {
  const params = await searchParams;
  await requireAdmin("/admin/customers");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const orders = await readOrders({ limit: 5000 }).catch((error) => {
    console.error(error);
    return null;
  });
  if (!orders) return <DatabaseNotice problem="failed" />;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const all = customersFrom(orders);
  const found = all.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <Form action="/admin/customers" className="mb-3 flex gap-2">
        <input key={search} type="search" name="q" defaultValue={search} placeholder="Name, phone or email" aria-label="Search customers" className={field} />
        <button type="submit" className="press rounded-full bg-plum px-5 text-sm font-semibold text-white">Search</button>
      </Form>
      <p className="mb-3 text-sm text-neutral-600">{found.length} of {all.length} customers</p>
      {found.length === 0 && <p className="py-8 text-center">{all.length ? "No customers found." : "Customers appear here after their first order."}</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {found.slice(0, 200).map((customer) => (
          <li key={customer.key} className="flex flex-col gap-1 rounded-2xl bg-white p-4 text-sm shadow-sm">
            <b className="text-base">{customer.name}</b>
            <span>{customer.phone}</span>
            <span className="break-all">{customer.email}</span>
            <span className="text-neutral-600">{customer.address}</span>
            <span className="mt-1">
              <b className="text-plum">{customer.orders}</b> order{customer.orders === 1 ? "" : "s"} · <b className="text-plum">{formatNaira(customer.spent)}</b> spent
            </span>
            <span className="text-xs text-neutral-500">Last order {formatDate(customer.lastOrder)}</span>
            <span className="mt-auto flex flex-wrap gap-2 pt-2">
              <a href={whatsappUrl(customer.phone, `Hello ${customer.name}, this is Fabled Hub.`)} target="_blank" rel="noopener noreferrer" className="press rounded-full bg-plum px-4 py-2 font-semibold text-white">WhatsApp</a>
              <Link href={`/admin/orders?q=${encodeURIComponent(customer.phone)}`} className="press rounded-full border border-plum px-4 py-2 font-semibold text-plum">Orders</Link>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Customers</h1>
      <Suspense fallback={<p>Loading customers…</p>}>
        <Customers searchParams={searchParams} />
      </Suspense>
    </>
  );
}
