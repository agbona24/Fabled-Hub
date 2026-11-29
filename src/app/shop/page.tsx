import { ShopScreen } from "@/components/ShopScreen";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Shop Women's Fashion", description: "Browse women's chic wears, modest and corporate looks, night wear and gym wear. Order on WhatsApp.", path: "/shop" });

export default function ShopPage() {
  return <ShopScreen />;
}
