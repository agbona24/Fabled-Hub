import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Page } from "@/components/Page";
import { ProductGrid } from "@/components/ProductCard";
import { ArrowIcon, CardIcon, DiamondIcon, ReturnIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";
import { categories, collections, review } from "@/lib/data";
import { getProducts } from "@/lib/server/products";
import { getSettings } from "@/lib/server/settings";
import { whatsappUrl } from "@/lib/phone";

const promises = [
  { label: "Premium Quality", Icon: DiamondIcon },
  { label: "Nationwide Delivery", Icon: TruckIcon },
  { label: "Secure Payment", Icon: CardIcon },
  { label: "Easy Returns", Icon: ReturnIcon },
];

function ViewAll({ href = "/shop" }: { href?: string }) {
  return (
    <Link href={href} transitionTypes={["nav-forward"]} className="press flex shrink-0 items-center gap-1 text-sm font-semibold text-plum">
      View All <ArrowIcon className="size-4" />
    </Link>
  );
}

export default async function Home() {
  const [products, { whatsapp }] = await Promise.all([getProducts(), getSettings()]);

  return (
    <Page>
      <Hero />

      <section className="px-4 pt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-plum">Shop by Category</h2>
          <ViewAll />
        </div>
        <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:grid sm:grid-cols-6">
          {categories.map((category) => (
            <li key={category.id} className="w-24 shrink-0 snap-start sm:w-auto">
              <Link href={`/shop?category=${category.id}`} transitionTypes={["nav-forward"]} className="press block text-center">
                <span className="relative block aspect-square overflow-hidden rounded-2xl">
                  <Image src={category.image} alt="" fill sizes="(min-width: 640px) 220px, 96px" className="object-cover" />
                </span>
                <span className="mt-1.5 block text-xs font-semibold sm:text-sm">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-4 py-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold text-plum">Bestsellers</h2>
            <span className="rounded-lg bg-rose px-2 py-1 text-xs font-medium text-plum">🔥 Most Loved</span>
          </div>
          <ViewAll />
        </div>
        <ProductGrid products={products.filter((p) => p.bestseller)} />
      </section>

      {/* New Arrivals and Sale appear only when there is something to show. */}
      {collections.map((collection) => {
        const items = products.filter(collection.includes).slice(0, 4);
        if (items.length === 0) return null;
        return (
          <section key={collection.id} className="px-4 pb-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-2xl font-bold text-plum">{collection.name}</h2>
              <ViewAll href={`/shop?category=${collection.id}`} />
            </div>
            <ProductGrid products={items} morph={false} />
          </section>
        );
      })}

      <ul className="grid grid-cols-2 gap-4 bg-blush/50 p-4 sm:grid-cols-4 md:rounded-2xl">
        {promises.map(({ label, Icon }) => (
          <li key={label} className="flex items-center justify-center gap-2 text-sm font-semibold">
            <Icon className="size-8 shrink-0 text-plum" />
            <span className="w-20 leading-tight">{label}</span>
          </li>
        ))}
      </ul>

      <figure className="m-4 flex items-center gap-4 rounded-2xl bg-blush p-4">
        <Image src={review.image} alt="" width={88} height={88} className="size-18 shrink-0 rounded-full object-cover sm:size-22" />
        <div>
          <p role="img" aria-label="5 out of 5 stars" className="text-lg tracking-widest text-amber-400">★★★★★</p>
          <blockquote className="text-sm sm:text-base">“{review.quote}”</blockquote>
          <figcaption className="mt-1 text-sm font-bold">– {review.author}</figcaption>
        </div>
      </figure>

      <a href={whatsappUrl(whatsapp, "Hello Fabled Hub, I would like to place an order.")} target="_blank" rel="noopener noreferrer" className="press mx-4 flex items-center justify-center gap-3 rounded-full bg-plum px-4 py-3.5 font-semibold text-white shadow-lg hover:bg-plum-dark md:mx-auto md:max-w-xl">
        <WhatsAppIcon className="size-7" />
        Chat on WhatsApp to Order
        <ArrowIcon className="size-5" />
      </a>
    </Page>
  );
}
