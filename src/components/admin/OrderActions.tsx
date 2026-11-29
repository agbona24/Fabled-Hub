"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { deleteOrder, setOrderStatus } from "@/app/admin/actions";
import type { OrderStatus } from "@/lib/orders";
import { button, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

const choices: Record<OrderStatus, { status: OrderStatus; label: string }[]> = {
  new: [{ status: "confirmed", label: "Confirm order" }, { status: "cancelled", label: "Cancel order" }],
  confirmed: [{ status: "delivered", label: "Mark delivered" }, { status: "cancelled", label: "Cancel order" }],
  delivered: [{ status: "cancelled", label: "Cancel (returned)" }],
  cancelled: [{ status: "new", label: "Reopen order" }],
};

export function OrderActions({ id, status }: { id: number; status: OrderStatus }) {
  const router = useRouter();
  const change = useAdminForm(setOrderStatus);
  const remove = useAdminForm(deleteOrder);
  const busy = change.pending || remove.pending;

  useEffect(() => {
    if (remove.state.done) router.push("/admin/orders");
  }, [remove.state.done, router]);

  const form = (values: Record<string, string>) => {
    const data = new FormData();
    for (const [name, value] of Object.entries({ id: String(id), ...values })) data.set(name, value);
    return data;
  };

  return (
    <div className="mt-5 flex flex-col gap-3">
      <Status state={change.state} />
      <div className="flex flex-wrap gap-3">
        {choices[status].map((choice, i) => (
          <button
            key={choice.status}
            type="button"
            disabled={busy}
            onClick={() => change.submit(form({ status: choice.status }))}
            className={i === 0 ? button : "press rounded-full border border-plum px-6 py-3 font-semibold text-plum disabled:opacity-60"}
          >
            {choice.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-neutral-500">Confirming takes the items out of stock. Cancelling puts them back.</p>
      <Status state={remove.state} />
      <button
        type="button"
        disabled={busy}
        onClick={() => window.confirm(`Delete order FH-${id} permanently?`) && remove.submit(form({}))}
        className="press mt-4 min-h-11 self-start text-sm font-semibold text-red-700 underline"
      >
        Delete order record
      </button>
    </div>
  );
}
