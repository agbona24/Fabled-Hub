import { JsonLd } from "@/components/JsonLd";
import { Page } from "@/components/Page";
import { Campaign } from "@/components/home/Campaign";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { Confidence } from "@/components/home/Confidence";
import { CuratedCollections, type Shelf } from "@/components/home/CuratedCollections";
import { FinalCta } from "@/components/home/FinalCta";
import { HomeMotion } from "@/components/home/HomeMotion";
import { HomeHero } from "@/components/home/HomeHero";
import { ProductOrbit } from "@/components/home/ProductOrbit";
import { ShopTheLook, type ShoppableLook } from "@/components/home/ShopTheLook";
import { categories, looks, shopPath, type Product } from "@/lib/data";
import { whatsappUrl } from "@/lib/phone";
import { pageMetadata, storeData } from "@/lib/seo";
import { getMostOrdered } from "@/lib/server/popular";
import { getProducts } from "@/lib/server/products";
import { getSettings } from "@/lib/server/settings";

export const metadata = pageMetadata({ path: "/" });

// The collection told as a story in the campaign section.
const CAMPAIGN_CATEGORY = "modesty";

export default async function Home() {
  const [products, settings, mostOrdered] = await Promise.all([getProducts(), getSettings(), getMostOrdered()]);
  const { whatsapp } = settings;

  // Curated shelves. Each product appears on one shelf only, in this order of priority.
  const shown = new Set<string>();
  const take = (items: Product[], limit = 8) => {
    const fresh = items.filter((p) => !shown.has(p.id)).slice(0, limit);
    fresh.forEach((p) => shown.add(p.id));
    return fresh;
  };
  const byId = new Map(products.map((p) => [p.id, p]));
  const shelves: Shelf[] = [
    { id: "trending", name: "Trending Now", note: "The pieces we are loving right now.", href: "/shop", products: take(products.filter((p) => p.bestseller)) },
    { id: "new", name: "New Arrivals", note: "Added to Fabled Hub in the last 30 days.", href: shopPath("new"), products: take(products.filter((p) => p.isNew)) },
    { id: "loved", name: "Most Loved", note: "Most ordered by our customers over the last 90 days.", href: "/shop", products: take(mostOrdered.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p))) },
    { id: "more", name: "More to Explore", note: "More pieces from across the collections.", href: "/shop", products: take(products) },
  ].filter((shelf) => shelf.products.length > 0);

  // Only looks whose products are all in the shop right now.
  const shoppableLooks: ShoppableLook[] = looks.flatMap((look) => {
    const items = look.items.map((item) => byId.get(item.productId));
    return items.every(Boolean) ? [{ ...look, products: items as Product[] }] : [];
  });

  // The Spotlight's 3D ring: bestsellers first, then the rest, photos only.
  const spotlight = [...products.filter((p) => p.bestseller), ...products.filter((p) => !p.bestseller)]
    .filter((p) => !p.image.endsWith(".svg"))
    .slice(0, 10);

  const campaign = categories.find((c) => c.id === CAMPAIGN_CATEGORY)!;
  const corporate = campaign.types?.find((t) => t.id === "corporate");
  const campaignHasProducts = products.some((p) => p.category === campaign.id);

  return (
    <Page bleed>
      <JsonLd data={storeData(settings)} />
      <HomeMotion />
      <HomeHero />
      <CategoryShowcase products={products} />
      {spotlight.length >= 5 && <ProductOrbit products={spotlight} />}
      <CuratedCollections shelves={shelves} />
      <Campaign
        eyebrow={`The ${campaign.name} Edit`}
        chapters={[
          { title: "Modest and Elegant", text: campaign.intro.replace(/ Order on WhatsApp\.$/, ""), image: "/images/hero-modesty.jpg" },
          ...(corporate ? [{ title: "Made for Work", text: corporate.intro, image: "/images/hero-corporate.jpg" }] : []),
        ]}
        href={campaignHasProducts ? shopPath(campaign.id) : undefined}
        whatsapp={whatsappUrl(whatsapp, `Hello Fabled Hub, what ${campaign.name.toLowerCase()} do you have?`)}
      />
      <ShopTheLook looks={shoppableLooks} />
      <Confidence whatsapp={whatsappUrl(whatsapp, "Hello Fabled Hub, I have a question.")} />
      <FinalCta whatsapp={whatsappUrl(whatsapp, "Hello Fabled Hub, I would like to place an order.")} />
    </Page>
  );
}
