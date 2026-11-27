import type { ActionState } from "@/app/admin/actions";

export const field = "w-full rounded-xl border border-rose bg-white px-3 py-2.5 text-base outline-none focus:border-plum focus:ring-4 focus:ring-rose/50";
export const button = "press rounded-full bg-plum px-6 py-3 font-semibold text-white hover:bg-plum-dark disabled:opacity-60";

export function Status({ state }: { state: ActionState }) {
  if (state.error) return <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">{state.message}</p>;
  return null;
}
