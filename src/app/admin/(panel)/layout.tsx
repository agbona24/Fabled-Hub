import { Suspense } from "react";
import { AdminNav, Sidebar } from "@/components/admin/AdminNav";
import { isSignedIn } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { countNewOrders } from "@/lib/server/orders";

// The number of new orders, shown in the menu.
async function NewOrders() {
  if (!(await isSignedIn()) || !isDatabaseConfigured()) return null;
  const count = await countNewOrders().catch(() => 0);
  if (!count) return null;
  return (
    <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-red-700 px-1.5 text-xs font-bold text-white">
      {count}
      <span className="sr-only"> new</span>
    </span>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const badge = (
    <Suspense>
      <NewOrders />
    </Suspense>
  );
  return (
    <div className="min-h-dvh md:pl-60 print:pl-0">
      <Suspense fallback={<Sidebar />}>
        <AdminNav badge={badge} />
      </Suspense>
      <main className="mx-auto max-w-4xl px-4 py-5">{children}</main>
    </div>
  );
}
