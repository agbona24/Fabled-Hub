import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopScreen } from "@/components/ShopScreen";
import { categories, collections } from "@/lib/data";
import { findSection, sectionMetadata } from "@/lib/server/sections";

export function generateStaticParams() {
  return [...categories, ...collections].map(({ id }) => ({ category: id }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">) {
  return sectionMetadata((await params).category);
}

async function Category({ params }: Pick<PageProps<"/shop/[category]">, "params">) {
  const { category } = await params;
  const section = findSection(category);
  if (!section) notFound();
  return <ShopScreen section={section} selected={category} />;
}

export default function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  return (
    <Suspense>
      <Category params={params} />
    </Suspense>
  );
}
