import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";

async function NewProduct() {
  await requireAdmin();
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  return <ProductForm />;
}

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-xl font-bold">Add a product</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <NewProduct />
      </Suspense>
    </div>
  );
}
