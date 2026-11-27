"use client";

import { formatNaira, whatsappLink, type Product } from "@/lib/data";
import { WhatsAppIcon } from "./icons";

export type CartLine = Product & { key: string; size: string; quantity: number };

const fields = [
  { name: "name", label: "Name", autoComplete: "name", type: "text" },
  { name: "phone", label: "Phone number", autoComplete: "tel", type: "tel" },
  { name: "email", label: "Email", autoComplete: "email", type: "email" },
  { name: "address", label: "Delivery address", autoComplete: "street-address", type: "text" },
];

const inputClass = "mt-1 w-full rounded-xl border border-rose bg-white px-4 py-3 text-base outline-none transition focus:border-plum focus:ring-4 focus:ring-rose/50";

type Props = { lines: CartLine[]; totalText: string; onCheck: () => boolean };

export function CheckoutForm({ lines, totalText, onCheck }: Props) {
  // Puts the order and the customer's details into one WhatsApp message.
  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onCheck()) return;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();

    const message = [
      "Hello Fabled Hub, I would like to order:",
      "",
      ...lines.map((l) => `• ${l.quantity} x ${l.name}${l.size ? ` (Size ${l.size})` : ""} — ${l.price ? formatNaira(l.price * l.quantity) : "price?"}`),
      `Total: ${totalText}`,
      "",
      "My details:",
      ...fields.map((f) => `${f.label}: ${value(f.name)}`),
    ].join("\n");

    // Same-tab navigation, because in-app browsers often block new tabs.
    window.location.assign(whatsappLink(message));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <h3 className="font-bold text-plum">Delivery details</h3>
      {fields.map(({ label, ...field }) => (
        <label key={field.name} className="text-sm font-medium">
          {label}
          {/* The pattern rejects entries that are only spaces. */}
          <input {...field} required pattern={field.type === "email" ? undefined : ".*\\S.*"} className={inputClass} />
        </label>
      ))}
      <button type="submit" className="flex items-center justify-center gap-2 press rounded-full bg-plum py-3.5 font-semibold text-white hover:bg-plum-dark">
        <WhatsAppIcon className="size-6" />
        Order via WhatsApp
      </button>
      <p className="text-center text-xs text-neutral-500">WhatsApp opens with your order filled in. Tap send to complete it.</p>
    </form>
  );
}
