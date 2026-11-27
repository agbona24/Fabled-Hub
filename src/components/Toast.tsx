"use client";

import Link from "next/link";
import { useToast } from "@/lib/store";
import { CheckIcon } from "./icons";

export function Toast() {
  const toast = useToast();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 md:bottom-6">
      {toast && (
        <div key={toast.id} className="toast pointer-events-auto flex max-w-md items-center gap-3 rounded-full bg-ink py-2.5 pr-2.5 pl-4 text-sm text-white shadow-xl">
          <CheckIcon className="size-5 shrink-0 text-rose" />
          <span className="line-clamp-1">{toast.text}</span>
          <Link href="/cart" className="shrink-0 rounded-full bg-white px-3 py-1 font-semibold text-plum">View</Link>
        </div>
      )}
    </div>
  );
}
