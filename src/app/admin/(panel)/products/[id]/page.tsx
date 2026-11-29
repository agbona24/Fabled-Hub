import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DatabaseNotice } from "@/components/admin/DatabaseNotice";
import { ProductForm } from "@/components/admin/ProductForm";
import { isAiConfigured } from "@/lib/server/ai";
import { requireAdmin } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { readProduct } from "@/lib/server/products";

// Time allowed for "Write with AI" to answer.
export const maxDuration = 60;

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  if (!isDatabaseConfigured()) return <DatabaseNotice problem="missing" />;
  const product = await readProduct((await params).id);
  if (!product) notFound();
  return <ProductForm key={product.id} product={product} ai={isAiConfigured()} />;
}

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-xl font-bold">Edit product</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <EditProduct params={params} />
      </Suspense>
    </div>
  );
}
