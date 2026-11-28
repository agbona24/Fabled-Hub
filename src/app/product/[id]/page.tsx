import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Availability } from "@/components/Availability";
import { Gallery } from "@/components/Gallery";
import { Page } from "@/components/Page";
import { Price } from "@/components/Price";
import { ProductActions } from "@/components/ProductActions";
import { ProductGrid } from "@/components/ProductCard";
import { ShareButton } from "@/components/ShareButton";
import { categories, formatNaira, galleryFor } from "@/lib/data";
import { getProducts } from "@/lib/server/products";
import { getSettings } from "@/lib/server/settings";
import { whatsappUrl } from "@/lib/phone";

export async function generateStaticParams() {
  const products = await getProducts();
  // Next.js needs at least one entry, even when the shop is empty.
  return products.length ? products.map(({ id }) => ({ id })) : [{ id: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[id]">): Promise<Metadata> {
  const { id } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.id === id);
  return {
    title: product?.name,
    openGraph: product && { title: product.name, images: [product.image] },
  };
}

// The boundary lets products added after the site was built load on first visit.
export default function ProductPage({ params }: PageProps<"/product/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[70dvh] max-w-6xl px-4 pt-3"><div className="aspect-3/4 max-h-[68dvh] w-full animate-pulse rounded-3xl bg-blush md:w-1/2" /></div>}>
      <ProductView params={params} />
    </Suspense>
  );
}

async function ProductView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [products, { whatsapp }] = await Promise.all([getProducts(), getSettings()]);
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  const category = categories.find((c) => c.id === product.category);
  const related = products.filter((p) => p.category === product.category && p.id !== id).slice(0, 4);

  return (
    <Page className="px-4 pt-3">
      <div className="md:grid md:grid-cols-2 md:gap-8">
        <Gallery key={product.id} productId={product.id} name={product.name} photos={galleryFor(product)} video={product.video} />

        <div className="flex flex-col gap-4 pt-4">
          {category && (
            <Link href={`/shop?category=${category.id}`} className="press w-fit rounded-full bg-blush px-3 py-1 text-xs font-semibold text-plum">{category.name}</Link>
          )}
          <h1 className="font-serif text-3xl text-plum md:text-4xl">{product.name}</h1>
          <div className="text-2xl">
            <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
          </div>
          <Availability stock={product.stock} />
          <a href={whatsappUrl(whatsapp, `Hello Fabled Hub, I have a question about the ${product.name}.`)} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-semibold text-plum underline">
            Ask about sizes on WhatsApp
          </a>
          <ProductActions product={product} />
          <ShareButton title={product.name} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-8">
          <h2 className="mb-3 text-xl font-bold text-plum">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </Page>
  );
}
