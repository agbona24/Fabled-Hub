"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { formatNaira, type Product } from "@/lib/data";
import { Price } from "../Price";
import { scrollToY } from "../SmoothScroll";
import { ArrowIcon, BackIcon } from "../icons";

// "The Spotlight": pieces from the shop stand in a 3D ring. On scroll the section holds
// and the ring turns, settling on one piece at a time; the arrows and keyboard focus turn
// it too, so it works without scroll motion. Phones get the same ring, a little smaller.
export function ProductOrbit({ products }: { products: Product[] }) {
  const count = products.length;
  const step = 360 / count;
  // Distance from the centre so neighbouring cards just clear each other.
  const radius = 0.5 / Math.tan(Math.PI / count) + 0.14;

  const section = useRef<HTMLElement>(null);
  const ring = useRef<HTMLUListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const rotation = useRef(0);
  const [active, setActive] = useState(0);

  // Turns the ring, shades each card by how far round it is, and names the front piece.
  const turnTo = (degrees: number) => {
    rotation.current = degrees;
    const el = ring.current;
    if (!el) return;
    el.style.setProperty("--rot", `${degrees}deg`);
    Array.from(el.children).forEach((card, i) => {
      const facing = Math.cos(((i * step + degrees) * Math.PI) / 180);
      (card as HTMLElement).style.setProperty("--face", String(Math.max(0, facing)));
    });
    setActive(((Math.round(-degrees / step) % count) + count) % count);
  };

  const go = (index: number) => {
    const st = trigger.current;
    const target = Math.max(0, Math.min(count - 1, index));
    if (st) scrollToY(st.start + (target / (count - 1)) * (st.end - st.start));
    else turnTo(-target * step);
  };

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    turnTo(0);
    const root = section.current;
    const stage = root?.querySelector<HTMLElement>("[data-orbit-stage]");
    if (!root || !stage) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const header = () => document.querySelector("header")?.offsetHeight ?? 0;
      const runway = () => window.innerHeight * 0.32 * (count - 1);
      gsap.set(stage, { position: "sticky", top: header() });
      gsap.set(root, { height: () => stage.offsetHeight + runway() });
      const state = { rot: 0 };
      const tween = gsap.to(state, {
        rot: -(count - 1) * step,
        ease: "none",
        onUpdate: () => turnTo(state.rot),
        scrollTrigger: {
          trigger: root,
          start: () => `top ${header()}`,
          end: () => `+=${runway()}`,
          scrub: 0.9,
          snap: { snapTo: 1 / (count - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: "power2.inOut" },
          invalidateOnRefresh: true,
        },
      });
      trigger.current = tween.scrollTrigger ?? null;

      // A gentle tilt towards the mouse, for depth.
      const tilt = gsap.quickTo(ring.current, "--tilt", { duration: 0.8, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "mouse") tilt((e.clientY / window.innerHeight - 0.5) * -10);
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      return () => {
        window.removeEventListener("pointermove", onMove);
        trigger.current = null;
      };
    });

    return () => mm.revert();
    // turnTo only reads refs and the fixed card count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, step]);

  const current = products[active];

  return (
    <section ref={section} aria-labelledby="orbit-title" className="relative bg-plum-dark text-white">
      <div data-orbit-stage className="relative isolate flex min-h-[600px] flex-col items-center justify-center overflow-hidden py-12 md:h-[calc(100svh-7rem)] md:min-h-[640px] md:py-10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_55%,rgb(123_30_62/0.75),transparent_65%)]" />
        <span className="film-grain" />

        <div data-reveal className="px-5 text-center">
          <p className="eyebrow text-rose">The Spotlight</p>
          <h2 id="orbit-title" className="mt-3 font-serif text-[clamp(2.3rem,5vw,4rem)] leading-none font-semibold">
            Every Piece, <span className="italic text-rose">in the Round</span>
          </h2>
        </div>

        <div className="orbit-scene relative mt-4 h-[clamp(14rem,32svh,16rem)] md:h-[clamp(17rem,44svh,25rem)] w-full md:mt-6">
          <ul
            ref={ring}
            className="orbit-ring absolute top-1/2 left-1/2"
            style={{ "--radius": radius } as React.CSSProperties}
          >
            {products.map((product, i) => (
              <li key={product.id} className="orbit-card" style={{ "--angle": `${i * step}deg` } as React.CSSProperties}>
                <Link
                  href={`/product/${product.id}`}
                  transitionTypes={["nav-forward"]}
                  onFocus={() => go(i)}
                  aria-label={product.name}
                  className="group relative block size-full overflow-hidden rounded-[1.25rem] bg-plum shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/10"
                >
                  <Image src={product.image} alt="" fill sizes="(min-width: 768px) 15rem, 9rem" className="object-cover transition-transform duration-700 ease-(--ease-silk) group-hover:scale-105" />
                  <span className="absolute inset-0 bg-linear-to-t from-plum-dark/50 to-transparent" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex w-full max-w-md items-center justify-between gap-4 px-5 md:mt-8">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous piece" className="press grid size-11 shrink-0 place-items-center rounded-full border border-white/30 transition-opacity hover:bg-white/10 disabled:opacity-30">
            <BackIcon className="size-5" />
          </button>
          <div aria-live="polite" className="min-w-0 text-center">
            <p className="truncate font-serif text-2xl font-semibold">{current?.name}</p>
            <div className="mt-1 flex items-center justify-center gap-3 text-sm text-white/85 [&_.text-neutral-500]:text-white/50 [&_.text-plum]:text-rose">
              <Price price={current?.price} oldPrice={current?.oldPrice} format={formatNaira} />
              <span className="text-white/40">{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            </div>
          </div>
          <button type="button" onClick={() => go(active + 1)} disabled={active === count - 1} aria-label="Next piece" className="press grid size-11 shrink-0 place-items-center rounded-full border border-white/30 transition-opacity hover:bg-white/10 disabled:opacity-30">
            <ArrowIcon className="size-5" />
          </button>
        </div>
        {current && (
          <Link href={`/product/${current.id}`} transitionTypes={["nav-forward"]} className="press mt-4 flex items-center gap-2 rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-plum hover:bg-white">
            View this piece <ArrowIcon className="size-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
