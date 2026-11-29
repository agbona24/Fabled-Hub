import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopScreen } from "@/components/ShopScreen";
import { categories } from "@/lib/data";
import { findSection, sectionMetadata } from "@/lib/server/sections";

export function generateStaticParams() {
  return categories.flatMap((c) => (c.types ?? []).map((t) => ({ category: c.id, type: t.id })));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]/[type]">) {
  const { category, type } = await params;
  return sectionMetadata(category, type);
}

async function Type({ params }: Pick<PageProps<"/shop/[category]/[type]">, "params">) {
  const { category, type } = await params;
  const section = findSection(category, type);
  if (!section) notFound();
  return <ShopScreen section={section} selected={category} selectedType={type} />;
}

export default function TypePage({ params }: PageProps<"/shop/[category]/[type]">) {
  return (
    <Suspense>
      <Type params={params} />
    </Suspense>
  );
}
