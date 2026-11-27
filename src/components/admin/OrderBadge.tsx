import type { OrderStatus } from "@/lib/orders";

const colours: Record<OrderStatus, string> = {
  new: "bg-rose text-plum",
  confirmed: "bg-amber-100 text-amber-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-neutral-200 text-neutral-600",
};

export function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${colours[status]}`}>{status}</span>;
}
