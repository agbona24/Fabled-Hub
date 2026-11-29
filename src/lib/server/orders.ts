import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";
import { sizesFor } from "@/lib/data";
import type { Customer, OrderLine } from "@/lib/order-message";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";
import { db } from "./db";
import { readAllProducts } from "./products";
import { removeUnusedImages, transaction } from "./transaction";

// A message that is safe to show to the customer or admin.
export class OrderError extends Error {}

export type RequestedItem = { id: string; size: string; quantity: number };

function clean(value: unknown, label: string, max: number) {
  const result = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  if (!result || result.length > max) throw new OrderError(`Check your ${label}.`);
  return result;
}

// Saves an order. Names, prices and stock come from the database, never from the browser.
export async function createOrder(items: RequestedItem[], details: Customer) {
  const customer: Customer = {
    name: clean(details?.name, "name", 100),
    phone: clean(details?.phone, "phone number", 30),
    email: clean(details?.email, "email", 150),
    address: clean(details?.address, "delivery address", 300),
  };
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) throw new OrderError("Your cart is empty or too large.");

  const products = new Map((await readAllProducts()).filter((p) => !p.hidden).map((p) => [p.id, p]));
  const wanted = new Map<string, number>();
  const lines = items.map((item) => {
    const product = products.get(String(item?.id));
    if (!product) throw new OrderError("An item in your cart is no longer available. Refresh the page.");
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new OrderError(`Check the quantity of ${product.name}.`);
    const sizes = sizesFor(product);
    const size = sizes.length ? String(item.size) : "";
    if (sizes.length && !sizes.includes(size)) throw new OrderError(`Choose a size for ${product.name}.`);
    wanted.set(product.id, (wanted.get(product.id) ?? 0) + quantity);
    const stock = product.stock;
    if (stock !== undefined && wanted.get(product.id)! > stock) {
      throw new OrderError(stock === 0 ? `${product.name} is out of stock.` : `Only ${stock} of ${product.name} left.`);
    }
    return { productId: product.id, name: product.name, size, quantity, price: product.price, image: product.image };
  });
  const total = lines.every((l) => l.price) ? lines.reduce((sum, l) => sum + l.price! * l.quantity, 0) : null;

  const orderId = await transaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO fh_orders (customer_name, phone, email, address, total) VALUES (?,?,?,?,?)",
      [customer.name, customer.phone, customer.email, customer.address, total],
    );
    for (const l of lines) {
      await connection.execute(
        "INSERT INTO fh_order_items (order_id, product_id, name, size, quantity, price, image) VALUES (?,?,?,?,?,?,?)",
        [result.insertId, l.productId, l.name, l.size, l.quantity, l.price ?? null, l.image],
      );
    }
    return result.insertId;
  });

  return { orderId, customer, lines: lines satisfies OrderLine[] };
}

type OrderRow = RowDataPacket & {
  id: number;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  total: number | null;
  delivery_fee: number | null;
  paid: number;
  note: string;
  created: number;
};

const SELECT = "SELECT *, UNIX_TIMESTAMP(created_at) AS created FROM fh_orders";

async function withItems(rows: OrderRow[]): Promise<Order[]> {
  if (rows.length === 0) return [];
  const [items] = await db().query<(RowDataPacket & { order_id: number; product_id: string; name: string; size: string; quantity: number; price: number | null; image: string })[]>(
    "SELECT * FROM fh_order_items WHERE order_id IN (?) ORDER BY id",
    [rows.map((r) => r.id)],
  );
  return rows.map((r) => ({
    id: r.id,
    status: r.status,
    customer: { name: r.customer_name, phone: r.phone, email: r.email, address: r.address },
    total: r.total,
    deliveryFee: r.delivery_fee ?? undefined,
    paid: Boolean(r.paid),
    note: r.note ?? "",
    createdAt: Number(r.created) * 1000,
    lines: items.filter((i) => i.order_id === r.id).map((i) => ({ productId: i.product_id, name: i.name, size: i.size, quantity: i.quantity, price: i.price ?? undefined, image: i.image })),
  }));
}

type Filter = { status?: OrderStatus; search?: string };

function matching({ status, search }: Filter) {
  const where: string[] = [];
  const values: string[] = [];
  if (status) {
    where.push("status = ?");
    values.push(status);
  }
  if (search) {
    where.push("(customer_name LIKE ? OR phone LIKE ? OR CONCAT('FH-', id) LIKE ?)");
    const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    values.push(like, like, like);
  }
  return { where: where.length ? `WHERE ${where.join(" AND ")}` : "", values };
}

// The newest orders, optionally with one status or matching a name, phone or order number.
export async function readOrders({ limit = 200, offset = 0, ...filter }: Filter & { limit?: number; offset?: number } = {}) {
  const { where, values } = matching(filter);
  const [rows] = await db().query<OrderRow[]>(`${SELECT} ${where} ORDER BY id DESC LIMIT ${Math.trunc(limit)} OFFSET ${Math.trunc(offset)}`, values);
  return withItems(rows);
}

export async function countOrders(filter: Filter = {}) {
  const { where, values } = matching(filter);
  const [[row]] = await db().query<(RowDataPacket & { total: number })[]>(`SELECT COUNT(*) AS total FROM fh_orders ${where}`, values);
  return Number(row.total);
}

// Delivery fee, payment and a private note.
export async function updateOrderDetails(id: number, details: { deliveryFee: number | null; paid: boolean; note: string }) {
  const [result] = await db().execute<ResultSetHeader>("UPDATE fh_orders SET delivery_fee = ?, paid = ?, note = ? WHERE id = ?", [details.deliveryFee, details.paid ? 1 : 0, details.note, id]);
  if (result.affectedRows === 0) throw new OrderError("This order no longer exists.");
}

export async function countNewOrders() {
  const [[row]] = await db().query<(RowDataPacket & { total: number })[]>("SELECT COUNT(*) AS total FROM fh_orders WHERE status = 'new'");
  return Number(row.total);
}

export async function readOrder(id: number) {
  const [rows] = await db().execute<OrderRow[]>(`${SELECT} WHERE id = ?`, [id]);
  return (await withItems(rows))[0] ?? null;
}

// Adds the order's items back to stock (direction 1) or takes them out (-1).
async function moveStock(connection: PoolConnection, orderId: number, direction: 1 | -1) {
  const [items] = await connection.execute<(RowDataPacket & { product_id: string; name: string; quantity: number })[]>(
    "SELECT product_id, MAX(name) AS name, SUM(quantity) AS quantity FROM fh_order_items WHERE order_id = ? GROUP BY product_id ORDER BY product_id",
    [orderId],
  );
  for (const item of items) {
    // Locks the product so two confirmations cannot sell the same last item.
    const [[product]] = await connection.execute<(RowDataPacket & { stock: number | null })[]>("SELECT stock FROM fh_products WHERE id = ? FOR UPDATE", [item.product_id]);
    if (!product || product.stock === null) continue; // deleted, or stock not tracked
    const stock = product.stock + direction * Number(item.quantity);
    if (stock < 0) throw new OrderError(`Not enough stock for ${item.name}: ${product.stock} left, ${item.quantity} ordered.`);
    await connection.execute("UPDATE fh_products SET stock = ? WHERE id = ?", [stock, item.product_id]);
  }
}

// Confirming or delivering takes the items out of stock once; cancelling puts them back.
export async function changeOrderStatus(id: number, status: OrderStatus) {
  if (!ORDER_STATUSES.includes(status)) throw new OrderError("Unknown status.");
  await transaction(async (connection) => {
    const [[order]] = await connection.execute<(RowDataPacket & { stock_taken: number })[]>("SELECT stock_taken FROM fh_orders WHERE id = ? FOR UPDATE", [id]);
    if (!order) throw new OrderError("This order no longer exists.");
    const take = status === "confirmed" || status === "delivered";
    if (take !== Boolean(order.stock_taken)) await moveStock(connection, id, take ? -1 : 1);
    await connection.execute("UPDATE fh_orders SET status = ?, stock_taken = ? WHERE id = ?", [status, take ? 1 : 0, id]);
  });
}

// Removes the record only. Stock stays as it is.
export async function removeOrder(id: number) {
  await transaction(async (connection) => {
    const [items] = await connection.execute<(RowDataPacket & { image: string })[]>("SELECT image FROM fh_order_items WHERE order_id = ?", [id]);
    await connection.execute("DELETE FROM fh_orders WHERE id = ?", [id]);
    await removeUnusedImages(connection, items.map((i) => i.image));
  });
}
