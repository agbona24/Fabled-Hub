import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "../icons";

const lines = ["Style That", "Moves", "With You."];

// Full-screen editorial opening. The photo settles in and the headline rises at once,
// so the buttons are usable straight away; HomeMotion adds a gentle parallax on scroll.
export function HomeHero() {
  return (
    <section data-hero className="relative isolate flex h-[clamp(520px,calc(100svh-8.5rem),880px)] overflow-hidden bg-plum text-white md:h-[clamp(560px,calc(100svh-7rem),860px)]">
      <div data-parallax className="absolute inset-0 -z-10 will-change-transform">
        <div className="hero-photo absolute inset-0">
          <Image src="/images/hero-satin.jpg" alt="" fill preload sizes="100vw" className="object-cover object-[78%_30%] md:object-[70%_25%]" />
        </div>
      </div>
      {/* Shading keeps the words readable without hiding the model. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-plum-dark/95 via-plum/40 to-transparent md:bg-linear-to-r md:from-plum-dark/90 md:via-plum/45 md:to-transparent" />

      <div data-hero-copy className="mx-auto flex w-full max-w-7xl flex-col justify-end px-5 pb-12 md:justify-center md:px-10 md:pb-0">
        <p className="eyebrow fade-up text-rose" style={{ "--delay": "0.1s" } as React.CSSProperties}>Fabled Hub · Women&apos;s Fashion</p>
        <h1 className="mt-4 font-serif text-[clamp(3.1rem,11vw,7.4rem)] leading-[0.92] font-semibold tracking-[-0.01em]">
          {lines.map((line, i) => (
            <span key={line} className="reveal-line" style={{ "--i": i } as React.CSSProperties}>
              <span className={i === 1 ? "italic text-rose" : undefined}>{line}</span>
            </span>
          ))}
        </h1>
        <p className="fade-up mt-5 max-w-md text-[0.98rem] leading-relaxed text-white/85 md:text-lg" style={{ "--delay": "0.55s" } as React.CSSProperties}>
          From chic everyday outfits to elegant modest wear, nightwear and gym essentials, discover fashion that makes every moment yours.
        </p>
        <div className="fade-up mt-8 flex flex-wrap gap-3" style={{ "--delay": "0.7s" } as React.CSSProperties}>
          <Link href="/shop" transitionTypes={["nav-forward"]} className="press flex items-center gap-2 rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold tracking-wide text-plum shadow-lg hover:bg-white">
            Shop Now <ArrowIcon className="size-4" />
          </Link>
          <a href="#collections" className="press flex items-center gap-2 rounded-full border border-white/60 px-7 py-3.5 text-sm font-semibold tracking-wide text-white backdrop-blur-sm hover:bg-white/10">
            Explore Collections
          </a>
        </div>
      </div>

      <a href="#collections" aria-label="Scroll to the collections" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.6rem] tracking-[0.3em] text-white/70 uppercase md:flex">
        Discover
        <span className="block h-10 w-px bg-linear-to-b from-white/80 to-transparent" />
      </a>
    </section>
  );
}
