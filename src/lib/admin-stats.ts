import type { Order } from "./orders";
import { internationalNumber } from "./phone";

const DAY = 86_400_000;
// Nigeria is one hour ahead of UTC all year.
const lagosDay = (time: number) => Math.floor((time + 3_600_000) / DAY);

// An order counts as a sale once it is confirmed or delivered.
export const isSale = (order: Order) => order.status === "confirmed" || order.status === "delivered";

const sum = (orders: Order[]) => orders.reduce((total, o) => total + (o.total ?? 0), 0);

export function summarise(orders: Order[], now = Date.now()) {
  const today = lagosDay(now);
  // The last "days" days, counting today.
  const within = (order: Order, days: number) => today - lagosDay(order.createdAt) < days;
  const sales = orders.filter(isSale);

  const periods = [
    { label: "Sales today", days: 1 },
    { label: "Last 7 days", days: 7 },
    { label: "Last 30 days", days: 30 },
  ].map(({ label, days }) => {
    const list = sales.filter((o) => within(o, days));
    return { label, total: sum(list), count: list.length };
  });

  const chart = Array.from({ length: 14 }, (_, i) => {
    const day = today - 13 + i;
    const count = orders.filter((o) => o.status !== "cancelled" && lagosDay(o.createdAt) === day).length;
    const label = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", timeZone: "UTC" }).format(day * DAY);
    return { label, count };
  });

  const sold = new Map<string, { name: string; image: string; quantity: number }>();
  for (const line of sales.filter((o) => within(o, 30)).flatMap((o) => o.lines)) {
    const item = sold.get(line.name) ?? { name: line.name, image: line.image, quantity: 0 };
    item.quantity += line.quantity;
    sold.set(line.name, item);
  }
  const topProducts = [...sold.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  return { periods, chart, topProducts };
}

export type CustomerSummary = {
  key: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  orders: number;
  spent: number;
  lastOrder: number;
};

// One entry per phone number, using the details from the newest order. Pass orders newest first.
export function customersFrom(orders: Order[]) {
  const customers = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const key = internationalNumber(order.customer.phone) || order.customer.email.toLowerCase();
    const found = customers.get(key) ?? { key, ...order.customer, orders: 0, spent: 0, lastOrder: order.createdAt };
    found.orders += 1;
    if (isSale(order)) found.spent += order.total ?? 0;
    customers.set(key, found);
  }
  return [...customers.values()];
}
