"use server";

import { headers } from "next/headers";
import { orderMessage, type Customer } from "@/lib/order-message";
import { isDatabaseConfigured } from "@/lib/server/db";
import { createOrder, OrderError, type RequestedItem } from "@/lib/server/orders";
import { tooMany } from "@/lib/server/rate-limit";
import { getSettings } from "@/lib/server/settings";
import { whatsappUrl } from "@/lib/phone";

export type PlaceOrderResult =
  | { status: "saved"; orderId: number; url: string }
  | { status: "rejected"; error: string }
  // The order could not be saved; the browser sends it to WhatsApp without an order number.
  | { status: "unsaved" };

export async function placeOrder(items: RequestedItem[], customer: Customer): Promise<PlaceOrderResult> {
  if (!isDatabaseConfigured()) return { status: "unsaved" };
  const request = await headers();
  const visitor = request.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  // Stops one visitor filling the database with orders.
  if (tooMany(`order:${visitor}`, 10)) return { status: "unsaved" };

  try {
    const order = await createOrder(items, customer);
    const host = request.get("x-forwarded-host") ?? request.get("host");
    const origin = process.env.SITE_URL || `${request.get("x-forwarded-proto") ?? "http"}://${host}`;
    return { status: "saved", orderId: order.orderId, url: whatsappUrl((await getSettings()).whatsapp, orderMessage({ ...order, origin })) };
  } catch (error) {
    if (error instanceof OrderError) return { status: "rejected", error: error.message };
    console.error(error);
    return { status: "unsaved" };
  }
}
