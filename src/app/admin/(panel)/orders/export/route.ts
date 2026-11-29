import { toCsv } from "@/lib/csv";
import { formatDate, ORDER_STATUSES } from "@/lib/orders";
import { isSignedIn } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readOrders } from "@/lib/server/orders";

// Downloads orders as a spreadsheet.
export async function GET(request: Request) {
  if (!(await isSignedIn())) return new Response("Sign in to the admin first.", { status: 401 });
  if (!isDatabaseConfigured()) return new Response("No database is connected.", { status: 503 });
  const asked = new URL(request.url).searchParams.get("status");
  const status = ORDER_STATUSES.find((s) => s === asked);
  const orders = await readOrders({ status, limit: 10000 });
  const csv = toCsv([
    ["Order", "Date", "Status", "Name", "Phone", "Email", "Address", "Items", "Items total (NGN)", "Delivery fee (NGN)", "Paid", "Note"],
    ...orders.map((o) => [
      `FH-${o.id}`,
      formatDate(o.createdAt),
      o.status,
      o.customer.name,
      o.customer.phone,
      o.customer.email,
      o.customer.address,
      o.lines.map((l) => `${l.quantity} x ${l.name}${l.size ? ` (${l.size})` : ""}`).join("; "),
      o.total ?? "",
      o.deliveryFee ?? "",
      o.paid ? "Yes" : "No",
      o.note,
    ]),
  ]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="fabled-hub-orders${status ? `-${status}` : ""}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
