import Link from "next/link";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { PriceTable } from "@/components/admin/PriceTable";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readAllProducts } from "@/lib/server/products";

async function Products() {
  await requireAdmin("/admin");
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const products = await readAllProducts().catch((error) => {
    console.error(error);
    return null;
  });
  if (!products) return <DatabaseNotice problem="failed" />;
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="press rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-white">+ Add product</Link>
      </div>
      <PriceTable products={products} />
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p>Loading products…</p>}>
      <Products />
    </Suspense>
  );
}
