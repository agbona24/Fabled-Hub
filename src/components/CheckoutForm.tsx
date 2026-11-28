"use client";

import { useState } from "react";
import { placeOrder } from "@/app/order-actions";
import type { Product } from "@/lib/data";
import { orderMessage, type Customer } from "@/lib/order-message";
import { cartStore, customerStore, lastOrderStore } from "@/lib/store";
import { WhatsAppIcon } from "./icons";
import { useWhatsApp } from "./SettingsProvider";

export type CartLine = Product & { key: string; size: string; quantity: number };

const fields: { name: keyof Customer; label: string; autoComplete: string; type: string; maxLength: number }[] = [
  { name: "name", label: "Name", autoComplete: "name", type: "text", maxLength: 100 },
  { name: "phone", label: "Phone number", autoComplete: "tel", type: "tel", maxLength: 30 },
  { name: "email", label: "Email", autoComplete: "email", type: "email", maxLength: 150 },
  { name: "address", label: "Delivery address", autoComplete: "street-address", type: "text", maxLength: 300 },
];

const inputClass = "mt-1 w-full rounded-xl border border-rose bg-white px-4 py-3 text-base outline-none transition focus:border-plum focus:ring-4 focus:ring-rose/50";

export function CheckoutForm({ lines, onCheck }: { lines: CartLine[]; onCheck: () => boolean }) {
  const whatsappLink = useWhatsApp();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const saved = customerStore.use();

  // Saves the order, then opens WhatsApp with the details and photo links.
  const submit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || !onCheck()) return;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const customer: Customer = { name: value("name"), phone: value("phone"), email: value("email"), address: value("address") };

    const remember = Boolean(data.get("remember"));
    setSending(true);
    setError("");
    const result = await placeOrder(lines.map(({ id, size, quantity }) => ({ id, size, quantity })), customer)
      // If saving fails, the order still goes to WhatsApp.
      .catch(() => ({ status: "unsaved" as const }));
    setSending(false);

    if (result.status === "rejected") {
      setError(result.error);
      return;
    }
    const url = result.status === "saved"
      ? result.url
      : whatsappLink(orderMessage({
          lines,
          customer,
          origin: window.location.origin,
        }));
    customerStore.set(() => (remember ? customer : null));
    if (result.status === "saved") {
      // The order is recorded, so empty the cart to avoid ordering it twice.
      lastOrderStore.set(() => ({ id: result.orderId, url }));
      cartStore.set(() => ({}));
    }
    // Same-tab navigation, because in-app browsers often block new tabs.
    window.location.assign(url);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h3 className="font-bold text-plum">Delivery details</h3>
      {fields.map(({ label, ...field }) => (
        <label key={field.name} className="text-sm font-medium">
          {label}
          {/* The pattern rejects entries that are only spaces. */}
          <input {...field} defaultValue={saved?.[field.name]} required pattern={field.type === "email" ? undefined : ".*\\S.*"} className={inputClass} />
        </label>
      ))}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="remember" defaultChecked className="size-5 accent-plum" />
        Remember my details on this device
      </label>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      <button type="submit" disabled={sending} className="press flex items-center justify-center gap-2 rounded-full bg-plum py-3.5 font-semibold text-white hover:bg-plum-dark disabled:opacity-60">
        <WhatsAppIcon className="size-6" />
        {sending ? "Preparing your order…" : "Order via WhatsApp"}
      </button>
      <p className="text-center text-xs text-neutral-500">WhatsApp opens with your order filled in. Tap send to complete it. We keep your details to deliver your order.</p>
    </form>
  );
}
