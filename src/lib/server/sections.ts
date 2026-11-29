import "server-only";
import type { Metadata } from "next";
import { categories, collections, shopPath, type Product } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { getProducts } from "./products";

// Looks up a category, type or collection from a shop address.
export function findSection(id: string, typeId?: string) {
  const category = categories.find((c) => c.id === id);
  if (typeId) {
    const type = category?.types?.find((t) => t.id === typeId);
    return type && { ...type, includes: (p: Product) => p.category === id && p.type === typeId };
  }
  if (category) return { ...category, includes: (p: Product) => p.category === id };
  return collections.find((c) => c.id === id);
}

export async function sectionMetadata(id: string, typeId?: string): Promise<Metadata> {
  const section = findSection(id, typeId);
  if (!section) return {};
  const items = (await getProducts()).filter(section.includes);
  return {
    ...pageMetadata({ title: `${section.title} in Nigeria`, description: section.intro, path: shopPath(id, typeId), image: items[0]?.image }),
    // Empty pages are kept out of search results until they have products.
    ...(items.length === 0 && { robots: { index: false, follow: true } }),
  };
}
