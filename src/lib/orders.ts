import type { Customer, OrderLine } from "./order-message";

export const ORDER_STATUSES = ["new", "confirmed", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type Order = { id: number; status: OrderStatus; customer: Customer; total: number | null; createdAt: number; lines: OrderLine[] };

export function formatDate(time: number) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(time);
}
