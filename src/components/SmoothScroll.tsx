"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

let lenis: Lenis | null = null;

// Scrolls the page to a position, gliding there when smooth scrolling is on.
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

// Silky, weighted scrolling for mouse wheels and trackpads, kept in step with the
// GSAP scroll animations. Phones keep their own native swiping, and visitors who
// ask for reduced motion keep normal scrolling. Open dialogs scroll natively.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const header = document.querySelector("header")?.offsetHeight ?? 0;
    const instance = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      anchors: { offset: -header - 8 },
      stopInertiaOnNavigate: true,
      prevent: (node) => node.closest("dialog, [data-lenis-prevent]") !== null,
    });
    lenis = instance;

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
