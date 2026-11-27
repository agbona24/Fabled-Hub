import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/server/products";

// Tells search engines which pages exist.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.SITE_URL || "http://localhost:3000";
  const products = await getProducts();
  return ["/", "/shop", ...products.map((p) => `/product/${p.id}`)].map((path) => ({ url: new URL(path, site).href }));
}
