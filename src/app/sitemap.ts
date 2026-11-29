import type { MetadataRoute } from "next";
import { categories, collections, shopPath } from "@/lib/data";
import { SITE_URL } from "@/lib/seo";
import { getProducts } from "@/lib/server/products";
import { findSection } from "@/lib/server/sections";

// Tells search engines which pages exist.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const sections = [
    ...categories.flatMap((c) => [[c.id], ...(c.types ?? []).map((t) => [c.id, t.id])]),
    ...collections.map((c) => [c.id]),
  ]
    // Categories join the list once they have products.
    .filter(([id, type]) => products.some(findSection(id, type)!.includes))
    .map(([id, type]) => shopPath(id, type));
  return ["/", "/shop", ...sections, ...products.map((p) => `/product/${p.id}`)].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
