import Image from "next/image";
import Link from "next/link";
import { categories, shopPath, type Product } from "@/lib/data";
import { ArrowIcon } from "../icons";

// "Discover Your Style": large editorial collection cards. Phones swipe through them;
// on large screens HomeMotion turns vertical scrolling into a slow horizontal glide.
export function CategoryShowcase({ products }: { products: Product[] }) {
  return (
    <section id="collections" data-hscroll className="relative scroll-mt-24 bg-ivory">
      <div data-hscroll-stage className="flex flex-col justify-center overflow-hidden py-14 md:py-20">
        <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-4 px-5 md:px-10">
          <div data-reveal>
            <p className="eyebrow text-burgundy">The Collections</p>
            <h2 className="mt-3 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-none font-semibold text-plum">Discover Your Style</h2>
          </div>
          <Link href="/shop" className="press hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-burgundy md:flex">
            Shop everything <ArrowIcon className="size-4" />
          </Link>
        </div>

        <ul data-hscroll-track className="no-scrollbar mt-8 flex snap-x snap-mandatory scroll-px-5 md:scroll-px-10 gap-3 overflow-x-auto px-5 md:mt-12 md:gap-5 md:px-[max(2.5rem,calc((100vw_-_80rem)/2_+_2.5rem))]">
          {categories.map((category, i) => {
            const count = products.filter((p) => p.category === category.id).length;
            const photo = !category.image.endsWith(".svg");
            return (
              <li key={category.id} className="w-[70vw] max-w-[22rem] shrink-0 snap-start sm:w-[42vw] lg:w-[min(26vw,24rem)] lg:max-w-none">
                <Link href={shopPath(category.id)} transitionTypes={["nav-forward"]} className="group relative block aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-burgundy text-white">
                  {photo ? (
                    <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 26vw, (min-width: 640px) 42vw, 70vw" className="object-cover transition-transform duration-[1.4s] ease-(--ease-silk) group-hover:scale-[1.07] motion-reduce:transition-none" />
                  ) : (
                    // No collection photo yet: an elegant lettered card instead of a placeholder picture.
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--color-burgundy),var(--color-plum-dark))] font-serif text-[9rem] leading-none text-white/10 italic">
                      {category.name[0]}
                    </span>
                  )}
                  <span className="absolute inset-0 bg-linear-to-t from-plum-dark/85 via-plum-dark/10 to-transparent" />
                  <span className="absolute top-4 left-5 font-serif text-lg text-white/80 italic">{String(i + 1).padStart(2, "0")}</span>
                  <span className="absolute inset-x-5 bottom-5 flex flex-col">
                    <span className="font-serif text-[2rem] leading-tight font-semibold">{category.name}</span>
                    <span className="mt-1 flex items-center justify-between text-xs tracking-[0.18em] text-white/80 uppercase">
                      {count > 0 ? `${count} ${count === 1 ? "piece" : "pieces"}` : "Coming soon"}
                      <span className="grid size-9 place-items-center rounded-full border border-white/50 transition-all duration-500 group-hover:border-white group-hover:bg-white group-hover:text-plum">
                        <ArrowIcon className="size-4" />
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
