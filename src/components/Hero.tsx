"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { slides } from "@/lib/data";
import { ArrowIcon, ReturnIcon, ShieldIcon, TruckIcon } from "./icons";

const perks = [
  { label: "Fast Delivery", Icon: TruckIcon },
  { label: "Secure Payment", Icon: ShieldIcon },
  { label: "Easy Returns", Icon: ReturnIcon },
];

export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  // Advance every 5 seconds. Swiping restarts the timer.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => show((index + 1) % slides.length), 5000);
    return () => clearTimeout(timer);
  }, [index]);

  const onDark = slides[index].wide === "dark" || slides[index].wide === "photo";

  return (
    <section aria-roledescription="carousel" className="@container relative overflow-hidden bg-[#f8e4e1] md:mx-3 md:mt-3 md:rounded-3xl">
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
      >
        {slides.map((slide, i) => {
          const Title = i === 0 ? "h1" : "h2";
          if (slide.wide === "photo") {
            return (
              <div key={slide.image} inert={i !== index} className="relative aspect-[792/430] min-h-52 w-full shrink-0 snap-center bg-plum md:aspect-[12/5]">
                <Image src={slide.image} alt="" fill sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover object-[40%_15%]" />
                {/* Light shading in the left corners only, so the model stays clear. */}
                <div className="absolute inset-0 bg-radial-[at_0%_0%] from-black/50 to-transparent to-40%" />
                <Title className="absolute top-[3.5cqw] left-[4cqw] font-serif text-[min(5.6cqw,3.5rem)] leading-none whitespace-nowrap text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">
                  {slide.title.join(" ")}
                </Title>
                <Link href={slide.href ?? "/shop"} transitionTypes={["nav-forward"]} className="press absolute bottom-[4cqw] left-[4cqw] flex h-[clamp(1.75rem,6cqw,3rem)] items-center gap-2 rounded-full bg-white px-[clamp(0.9rem,3.5cqw,2rem)] text-[clamp(0.75rem,2.8cqw,1.15rem)] font-semibold text-plum shadow-lg hover:bg-blush">
                  Shop Now <ArrowIcon className="size-[1.2em]" />
                </Link>
              </div>
            );
          }
          return (
            <div key={slide.image} inert={i !== index} className={`relative aspect-[792/430] min-h-52 w-full shrink-0 snap-center md:aspect-[12/5] ${slide.wide === "dark" ? "bg-plum text-white" : "bg-linear-to-r from-[#fbeae8] to-[#e9c8c0]"}`}>
              <div className={`absolute inset-y-0 right-0 ${slide.wide ? "w-full" : "w-[53%] mask-l-from-70% md:w-[46%]"}`}>
                <Image src={slide.image} alt="" fill preload={i === 0} sizes={slide.wide ? "(min-width: 1152px) 1152px, 100vw" : "(min-width: 768px) 530px, 56vw"} className={`object-cover ${slide.wide ? "object-[100%_15%]" : "object-[50%_18%]"}`} />
              </div>
              {/* Softens furniture or shadows behind the text on light photos. */}
              {slide.wide === "light" && <div className="absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-[#f6e6e1]/90 via-[#f6e6e1]/60 to-transparent" />}
              <div className="relative flex h-full flex-col justify-center pb-[2cqw] pl-[5cqw]">
                <div className="pl-[3cqw]">
                  <Title className={`font-serif text-[min(7.8cqw,4.5rem)] leading-[0.92] ${slide.wide === "dark" ? "text-white" : "text-plum"}`}>
                    {slide.title.map((line) => <span key={line} className="block">{line}</span>)}
                  </Title>
                  <p className="mt-[1.8cqw] max-w-[40cqw] text-[clamp(0.7rem,2.6cqw,1.25rem)] leading-snug">{slide.text}</p>
                </div>
                <ul className={`mt-[2.2cqw] flex w-fit gap-[1.6cqw] text-[clamp(0.45rem,1.7cqw,0.875rem)] whitespace-nowrap ${slide.wide === "light" ? "max-md:ml-[1.5cqw] max-md:rounded-full max-md:bg-white/80 max-md:px-[1.5cqw] max-md:py-[0.6cqw]" : ""}`}>
                  {perks.map(({ label, Icon }) => (
                    <li key={label} className="flex items-center gap-[0.6cqw]">
                      <Icon className={`size-[clamp(0.65rem,2.5cqw,1.5rem)] ${slide.wide === "dark" ? "text-rose" : "text-plum"}`} />
                      {label}
                    </li>
                  ))}
                </ul>
                <Link href={slide.href ?? "/shop"} transitionTypes={["nav-forward"]} className={`press mt-[2.4cqw] ml-[3cqw] flex h-[clamp(2rem,7cqw,3.5rem)] w-[clamp(8rem,31.5cqw,16rem)] items-center justify-center gap-2 rounded-full text-[clamp(0.8rem,3.2cqw,1.35rem)] font-semibold ${slide.wide === "dark" ? "bg-white text-plum hover:bg-blush" : "bg-plum text-white hover:bg-plum-dark"}`}>
                  Shop Now <ArrowIcon className="size-[1.2em]" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-0 bottom-0.5 flex justify-center md:bottom-3">
        {slides.map((slide, i) => (
          <button key={slide.image} type="button" onClick={() => show(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === index} className="p-1.5">
            <span className={`block h-2 rounded-full shadow transition-all duration-300 ${i === index ? (onDark ? "w-5 bg-white" : "w-5 bg-plum") : onDark ? "w-2 bg-white/50" : "w-2 bg-white"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
