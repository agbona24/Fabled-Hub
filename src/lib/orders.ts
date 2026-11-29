import type { Customer, OrderLine } from "./order-message";

export const ORDER_STATUSES = ["new", "confirmed", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type Order = {
  id: number;
  status: OrderStatus;
  customer: Customer;
  total: number | null; // items only
  deliveryFee?: number;
  paid: boolean;
  note: string; // seen only in the admin
  createdAt: number;
  lines: OrderLine[];
};

export const PAGE_SIZE = 25;

// Which page to show, from the "page" part of the address.
export function pageNumber(value: unknown, total: number, size = PAGE_SIZE) {
  const asked = typeof value === "string" && /^\d{1,6}$/.test(value) ? Number(value) : 1;
  return Math.min(Math.max(asked, 1), Math.max(Math.ceil(total / size), 1));
}

export function formatDate(time: number) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(time);
}
