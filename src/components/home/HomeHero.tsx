import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "../icons";
import { SilkScene } from "./SilkScene";

const lines = ["Style That", "Moves", "With You."];

// Cinematic opening. Black letterbox bars part like a curtain over a 3D satin scene, the
// campaign photo sits in a framed window, and the headline rises line by line. On scroll
// (HomeMotion) the scene holds while the window opens to full screen, the camera pushes
// into the satin, the words drift away and the closing line arrives between widescreen bars.
// Everything is in place and clickable straight away, and still without motion.
export function HomeHero() {
  return (
    <section data-hero className="relative bg-plum-dark text-white">
      <div data-hero-stage className="relative isolate flex h-[clamp(560px,calc(100svh-8.5rem),900px)] overflow-hidden md:h-[clamp(580px,calc(100svh-7rem),900px)]">
        <div className="absolute inset-0 -z-30 bg-[radial-gradient(ellipse_at_30%_40%,var(--color-burgundy),var(--color-plum-dark)_70%)]" />
        <SilkScene className="absolute inset-0 -z-20" />

        {/* The photo window, which opens to full screen as you scroll. */}
        <div data-hero-window className="hero-window absolute inset-0 -z-10 overflow-hidden">
          <div data-hero-photo className="absolute inset-0 will-change-transform">
            <div className="hero-photo absolute inset-0">
              <Image src="/images/hero-satin.jpg" alt="" fill preload sizes="100vw" className="object-cover object-[64%_22%] md:object-[72%_25%]" />
            </div>
          </div>
          <div data-hero-shade className="absolute inset-0 bg-linear-to-t from-plum-dark/90 via-plum-dark/30 to-plum-dark/10 opacity-0" />
        </div>
        {/* Keeps the words readable over the satin and the photo. */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-plum-dark/85 via-transparent to-transparent md:bg-linear-to-r md:from-plum-dark/70 md:via-plum-dark/10" />

        <div data-hero-copy className="mx-auto flex w-full max-w-7xl flex-col justify-end px-5 pb-10 md:justify-center md:px-10 md:pb-0">
          <p className="eyebrow fade-up text-rose" style={{ "--delay": "0.9s" } as React.CSSProperties}>Fabled Hub · Women&apos;s Fashion</p>
          <h1 className="mt-4 font-serif text-[clamp(2.9rem,11vw,7.6rem)] leading-[0.92] font-semibold tracking-[-0.01em] [text-shadow:0_2px_30px_rgb(52_10_38/0.45)]">
            {lines.map((line, i) => (
              <span key={line} data-hero-line className="reveal-line" style={{ "--i": i + 6 } as React.CSSProperties}>
                <span className={i === 1 ? "italic text-rose" : undefined}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="fade-up mt-5 hidden max-w-md text-[0.98rem] leading-relaxed text-white/85 sm:block md:text-lg" style={{ "--delay": "1.35s" } as React.CSSProperties}>
            From chic everyday outfits to elegant modest wear, nightwear and gym essentials, discover fashion that makes every moment yours.
          </p>
          <div className="fade-up mt-7 flex flex-wrap gap-3 md:mt-8" style={{ "--delay": "1.5s" } as React.CSSProperties}>
            <Link href="/shop" transitionTypes={["nav-forward"]} className="press flex items-center gap-2 rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold tracking-wide text-plum shadow-lg hover:bg-white">
              Shop Now <ArrowIcon className="size-4" />
            </Link>
            <a href="#collections" className="press flex items-center gap-2 rounded-full border border-white/60 px-7 py-3.5 text-sm font-semibold tracking-wide text-white backdrop-blur-sm hover:bg-white/10">
              Explore Collections
            </a>
          </div>
        </div>

        {/* The closing line, shown once the window has opened. */}
        <p data-hero-end aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[18%] px-6 text-center font-serif text-[clamp(2.2rem,6vw,5rem)] leading-none font-semibold opacity-0">
          Every moment, <span className="italic text-rose">yours.</span>
        </p>

        {/* Widescreen bars: they open on arrival and close in a little for the closing shot. */}
        <span data-bar="top" className="letterbox top-0 origin-top" />
        <span data-bar="bottom" className="letterbox bottom-0 origin-bottom" />
        <span className="film-grain" />

        <a href="#collections" aria-label="Scroll to the collections" className="fade-up absolute right-6 bottom-6 hidden items-center gap-3 text-[0.6rem] tracking-[0.3em] text-white/70 uppercase md:flex" style={{ "--delay": "1.8s" } as React.CSSProperties}>
          Scroll
          <span className="scroll-cue relative block h-px w-14 overflow-hidden bg-white/25" />
        </a>
      </div>
    </section>
  );
}
