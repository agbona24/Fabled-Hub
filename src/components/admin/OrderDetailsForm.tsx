"use client";

import { saveOrderDetails } from "@/app/admin/actions";
import type { Order } from "@/lib/orders";
import { field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

export function OrderDetailsForm({ order }: { order: Order }) {
  const { state, pending, onSubmit } = useAdminForm(saveOrderDetails);
  return (
    <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="font-bold text-plum">Delivery, payment and notes</h2>
      <input type="hidden" name="id" value={order.id} />
      <label className="text-sm font-semibold">
        Delivery fee (₦)
        <input key={order.deliveryFee} name="deliveryFee" inputMode="numeric" defaultValue={order.deliveryFee} placeholder="Leave empty until agreed" className={`mt-1 ${field}`} />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input key={String(order.paid)} type="checkbox" name="paid" defaultChecked={order.paid} className="size-5 accent-plum" />
        Payment received
      </label>
      <label className="text-sm font-semibold">
        Private note
        <textarea name="note" rows={3} maxLength={1000} defaultValue={order.note} placeholder="Only you see this. e.g. deliver after 4pm" className={`mt-1 ${field}`} />
      </label>
      <Status state={state} />
      <button type="submit" disabled={pending} className="press self-start rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{pending ? "Saving…" : "Save details"}</button>
    </form>
  );
}
