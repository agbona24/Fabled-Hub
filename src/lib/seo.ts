import type { Metadata } from "next";
import { categories, galleryFor, shopPath, type Product } from "./data";
import { NETWORKS, type ShopSettings } from "./settings";

// The public address of the site. Set SITE_URL when publishing.
export const SITE_URL = process.env.SITE_URL || "http://localhost:3000";
export const HOME_TITLE = "Fabled Hub | Women's Chic, Modest & Night Wear in Nigeria";
export const HOME_DESCRIPTION = "Women's fashion in Nigeria: chic wears, modest and corporate looks, night wear and gym wear. Browse and order easily on WhatsApp.";

const absolute = (path: string) => new URL(path, SITE_URL).href;

// Cuts text at a word, to the length search results show.
export function summary(text: string, length = 155) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= length ? flat : `${flat.slice(0, flat.lastIndexOf(" ", length - 1))}…`;
}

// Title, description, preferred address and link preview for one page.
export function pageMetadata({ title, description = HOME_DESCRIPTION, path, image = "/images/hero-satin.jpg" }: { title?: string; description?: string; path: string; image?: string }): Metadata {
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: { title: title ?? HOME_TITLE, description, url: path, siteName: "Fabled Hub", locale: "en_NG", type: "website", images: [image] },
  };
}

// The facts below are "structured data": search engines read them to understand a page.
export function storeData(settings: ShopSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "Fabled Hub",
    url: absolute("/"),
    logo: absolute("/icons/icon-512.png"),
    description: HOME_DESCRIPTION,
    telephone: `+${settings.whatsapp}`,
    ...(settings.address && { address: settings.address }),
    sameAs: NETWORKS.map(({ key }) => settings[key]).filter(Boolean),
  };
}

export function breadcrumbData(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, path }, i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}

export function productDescription(product: Product) {
  if (product.description) return summary(product.description);
  const category = categories.find((c) => c.id === product.category);
  const type = category?.types?.find((t) => t.id === product.type);
  const group = [type?.name, category?.name].filter(Boolean).join(", ");
  const price = product.price ? ` ₦${product.price.toLocaleString("en-NG")}.` : "";
  return summary(`${product.name}${group ? ` from our ${group} collection` : ""}.${price} Order on WhatsApp from Fabled Hub.`);
}

// Only for priced products: search engines need a price to show product details.
export function productData(product: Product) {
  if (!product.price) return null;
  const category = categories.find((c) => c.id === product.category);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.id,
    description: product.description || productDescription(product),
    image: galleryFor(product).map(absolute),
    ...(category && { category: category.name }),
    offers: {
      "@type": "Offer",
      url: absolute(`/product/${product.id}`),
      priceCurrency: "NGN",
      price: product.price,
      availability: `https://schema.org/${product.stock === 0 ? "OutOfStock" : "InStock"}`,
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

// The trail Home → Shop → category → type.
export function crumbsFor(categoryId?: string, typeId?: string) {
  const category = categories.find((c) => c.id === categoryId);
  const type = category?.types?.find((t) => t.id === typeId);
  return [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    ...(category ? [{ name: category.name, path: shopPath(category.id) }] : []),
    ...(category && type ? [{ name: type.name, path: shopPath(category.id, type.id) }] : []),
  ];
}
