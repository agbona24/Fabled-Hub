import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { OrderActions } from "@/components/admin/OrderActions";
import { OrderBadge } from "@/components/admin/OrderBadge";
import { OrderDetailsForm } from "@/components/admin/OrderDetailsForm";
import { PrintButton } from "@/components/admin/PrintButton";
import { formatNaira } from "@/lib/data";
import { formatDate, type Order } from "@/lib/orders";
import { whatsappUrl } from "@/lib/phone";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readOrder } from "@/lib/server/orders";
import { readAllProducts } from "@/lib/server/products";

// A ready-written update to send the customer, matching the order's status.
function customerMessage({ id, status, customer, total, deliveryFee, paid }: Order) {
  const delivery = deliveryFee === undefined ? "" : ` Delivery: ${deliveryFee ? formatNaira(deliveryFee) : "free"}.`;
  const amount = total === null ? delivery : `${delivery} Total: ${formatNaira(total + (deliveryFee ?? 0))}${paid ? " (paid)" : ""}.`;
  const text = {
    new: `we received your order FH-${id}.${amount} Please confirm so we can prepare it.`,
    confirmed: `your order FH-${id} is confirmed.${amount} We will deliver to: ${customer.address}.`,
    delivered: `your order FH-${id} has been delivered. Thank you for shopping with us!`,
    cancelled: `your order FH-${id} has been cancelled. Reply here if you have any questions.`,
  }[status];
  return `Hello ${customer.name}, this is Fabled Hub: ${text}`;
}

async function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const number = /^\d{1,9}$/.test(id) ? Number(id) : 0;
  await requireAdmin(number ? `/admin/orders/${number}` : "/admin/orders");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const order = number ? await readOrder(number) : null;
  if (!order) notFound();
  const { customer } = order;
  // Items whose product has since been deleted are shown without a link.
  const existing = new Set((await readAllProducts()).map((p) => p.id));

  return (
    <>
      <Link href="/admin/orders" className="press mb-2 inline-grid min-h-11 place-items-center text-sm font-semibold text-plum print:hidden">← All orders</Link>
      <p className="hidden font-serif text-3xl text-plum print:block">Fabled Hub</p>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Order FH-{order.id}</h1>
        <OrderBadge status={order.status} />
      </div>
      <p className="text-sm text-neutral-500">{formatDate(order.createdAt)}</p>

      <ul className="mt-4 flex flex-col gap-3">
        {order.lines.map((line, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
            <a href={line.image} target="_blank" rel="noopener noreferrer" className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-blush" aria-label={`Open photo of ${line.name}`}>
              <Image src={line.image} alt={line.name} fill sizes="96px" className="object-contain" />
            </a>
            <div className="text-sm">
              <p className="font-semibold">{line.name}</p>
              {line.size && <p>Size: <b>{line.size}</b></p>}
              <p>Quantity: <b>{line.quantity}</b></p>
              <p className="font-bold text-plum">{line.price ? formatNaira(line.price * line.quantity) : "Price to be confirmed"}</p>
              {line.productId && existing.has(line.productId) && (
                <Link href={`/admin/products/${line.productId}`} className="press inline-grid min-h-11 place-items-center font-semibold text-plum underline print:hidden">Open product</Link>
              )}
            </div>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1 py-3">
        {order.deliveryFee !== undefined && (
          <>
            <dt>Items</dt>
            <dd className="text-right">{order.total === null ? "To be confirmed" : formatNaira(order.total)}</dd>
            <dt>Delivery</dt>
            <dd className="text-right">{order.deliveryFee ? formatNaira(order.deliveryFee) : "Free"}</dd>
          </>
        )}
        <dt className="text-lg font-bold">Total</dt>
        <dd className="text-right text-lg font-bold">{order.total === null ? "To be confirmed" : formatNaira(order.total + (order.deliveryFee ?? 0))}</dd>
        <dt>Payment</dt>
        <dd className={`text-right font-bold ${order.paid ? "text-green-700" : "text-amber-700"}`}>{order.paid ? "Paid" : "Not paid"}</dd>
      </dl>

      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 rounded-2xl bg-blush p-4 text-sm">
        <dt className="font-semibold">Name</dt>
        <dd>{customer.name}</dd>
        <dt className="font-semibold">Phone</dt>
        <dd><a href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center underline">{customer.phone}</a></dd>
        <dt className="font-semibold">Email</dt>
        <dd className="break-all"><a href={`mailto:${customer.email}`} className="inline-flex min-h-11 items-center underline">{customer.email}</a></dd>
        <dt className="font-semibold">Address</dt>
        <dd>{customer.address}</dd>
      </dl>

      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        <a href={whatsappUrl(customer.phone, customerMessage(order))} target="_blank" rel="noopener noreferrer" className="press rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-white">Message customer on WhatsApp</a>
        <PrintButton />
      </div>

      <div className="print:hidden">
        <OrderDetailsForm key={`${order.deliveryFee}-${order.paid}-${order.note}`} order={order} />
        <OrderActions key={order.status} id={order.id} status={order.status} />
      </div>
    </>
  );
}

export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<p>Loading order…</p>}>
        <OrderDetails params={params} />
      </Suspense>
    </div>
  );
}
