import { formatNaira } from "./data";

export type OrderLine = { name: string; size: string; quantity: number; price?: number; image: string };
export type Customer = { name: string; phone: string; email: string; address: string };

// The WhatsApp message for an order. "origin" turns photo paths into full links.
export function orderMessage({ lines, customer, origin, orderId }: { lines: OrderLine[]; customer: Customer; origin: string; orderId?: number }) {
  const total = lines.every((l) => l.price) ? formatNaira(lines.reduce((sum, l) => sum + l.price! * l.quantity, 0)) : "To be confirmed";
  return [
    `Hello Fabled Hub, I would like to order:${orderId ? ` (Order FH-${orderId})` : ""}`,
    "",
    ...lines.flatMap((l) => [
      `• ${l.quantity} x ${l.name}${l.size ? ` (Size ${l.size})` : ""} — ${l.price ? formatNaira(l.price * l.quantity) : "price?"}`,
      `  Photo: ${new URL(l.image, origin).href}`,
    ]),
    `Total: ${total}`,
    "",
    "My details:",
    `Name: ${customer.name}`,
    `Phone number: ${customer.phone}`,
    `Email: ${customer.email}`,
    `Delivery address: ${customer.address}`,
    ...(orderId ? ["", `View order (admin): ${new URL(`/admin/orders/${orderId}`, origin).href}`] : []),
  ].join("\n");
}
