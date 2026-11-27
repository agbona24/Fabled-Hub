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

  return (
    <section aria-roledescription="carousel" className="relative mx-3 mt-3 overflow-hidden rounded-3xl bg-blush">
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
      >
        {slides.map((slide, i) => {
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div key={slide.image} inert={i !== index} className="relative min-h-[25rem] w-full shrink-0 snap-center md:min-h-[30rem]">
              <div className="absolute inset-y-0 right-0 w-3/5 md:w-1/2">
                <Image src={slide.image} alt="" fill preload={i === 0} sizes="(min-width: 768px) 576px, 80vw" className="object-cover object-[85%_15%]" />
                <div className="absolute inset-0 bg-linear-to-r from-blush via-blush/20 to-transparent" />
              </div>
              <div className="relative flex min-h-[25rem] max-w-md flex-col justify-center px-6 pt-6 pb-14 md:min-h-[30rem] md:px-12">
                <Title className="font-serif text-5xl leading-[1.02] text-plum md:text-6xl">
                  {slide.title.map((line) => <span key={line} className="block">{line}</span>)}
                </Title>
                <p className="mt-3 max-w-60 text-base md:max-w-xs md:text-lg">{slide.text}</p>
                <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-xs">
                  {perks.map(({ label, Icon }) => (
                    <li key={label} className="flex items-center gap-1">
                      <Icon className="size-5 text-plum" />
                      {label}
                    </li>
                  ))}
                </ul>
                <Link href="/shop" transitionTypes={["nav-forward"]} className="press mt-5 flex w-fit items-center gap-3 rounded-full bg-plum px-10 py-3 text-lg font-semibold text-white hover:bg-plum-dark">
                  Shop Now <ArrowIcon className="size-5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        {slides.map((slide, i) => (
          <button key={slide.image} type="button" onClick={() => show(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === index} className="p-1.5">
            <span className={`block h-2.5 rounded-full shadow transition-all duration-300 ${i === index ? "w-7 bg-plum" : "w-2.5 bg-white"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
