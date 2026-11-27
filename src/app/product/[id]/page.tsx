import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Page } from "@/components/Page";
import { Price } from "@/components/Price";
import { ProductActions } from "@/components/ProductActions";
import { ProductGrid } from "@/components/ProductCard";
import { categories, formatNaira, products, whatsappLink } from "@/lib/data";

export function generateStaticParams() {
  return products.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/product/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: products.find((p) => p.id === id)?.name };
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  const category = categories.find((c) => c.id === product.category);
  const related = products.filter((p) => p.category === product.category && p.id !== id).slice(0, 4);
  const photos = [product.image, ...(product.fullImage ? [product.fullImage] : [])];

  return (
    <Page className="px-4 pt-3">
      <div className="md:grid md:grid-cols-2 md:gap-8">
        <div>
          <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-3xl">
            {photos.map((photo, i) => {
              const frame = (
                <div className="relative aspect-3/4 max-h-[68dvh] w-full overflow-hidden rounded-3xl bg-blush">
                  <Image src={photo} alt={i === 0 ? product.name : `${product.name}, full photo`} fill preload={i === 0} sizes="(min-width: 768px) 560px, 100vw" className="object-contain" />
                </div>
              );
              return (
                <div key={photo} className="w-full shrink-0 snap-center">
                  {i === 0 ? <ViewTransition name={`photo-${product.id}`} share="morph" default="none">{frame}</ViewTransition> : frame}
                </div>
              );
            })}
          </div>
          {photos.length > 1 && <p className="mt-2 text-center text-xs text-neutral-500">Swipe for the full photo →</p>}
        </div>

        <div className="flex flex-col gap-4 pt-4">
          {category && (
            <Link href={`/shop?category=${category.id}`} className="press w-fit rounded-full bg-blush px-3 py-1 text-xs font-semibold text-plum">{category.name}</Link>
          )}
          <h1 className="font-serif text-3xl text-plum md:text-4xl">{product.name}</h1>
          <div className="text-2xl">
            <Price price={product.price} oldPrice={product.oldPrice} format={formatNaira} />
          </div>
          <a href={whatsappLink(`Hello Fabled Hub, I have a question about the ${product.name}.`)} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-semibold text-plum underline">
            Ask about sizes on WhatsApp
          </a>
          <ProductActions product={product} />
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
