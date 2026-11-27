"use client";

import { lastOrderStore } from "@/lib/store";
import { CheckIcon, WhatsAppIcon } from "./icons";

// Shown after an order is saved, in case the WhatsApp message was not sent.
export function LastOrder() {
  const order = lastOrderStore.use();
  if (!order) return null;
  return (
    <section className="mb-5 flex flex-col items-center gap-3 rounded-2xl bg-blush p-5 text-center">
      <CheckIcon className="pop size-10 text-plum" />
      <h2 className="text-lg font-bold text-plum">Order FH-{order.id} saved</h2>
      <p className="text-sm">Please make sure you tapped <b>send</b> in WhatsApp so we can confirm it.</p>
      <a href={order.url} className="press flex items-center gap-2 rounded-full bg-plum px-6 py-3 font-semibold text-white">
        <WhatsAppIcon className="size-5" />
        Open WhatsApp again
      </a>
      <button type="button" onClick={() => lastOrderStore.set(() => null)} className="press text-sm font-semibold text-plum underline">I have sent it</button>
    </section>
  );
}
