"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";

// Scroll animations for the home page, added on top of a page that already works without
// them. Nothing runs for visitors who ask for reduced motion, and nothing blocks a click:
// every link and button is usable while (and before) anything moves.
// Pinned scenes use CSS "sticky" rather than GSAP pinning, so React's page stays untouched.
export function HomeMotion() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    const headerHeight = () => document.querySelector("header")?.offsetHeight ?? 0;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Words and cards drift up into place as they arrive.
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 36, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });

      // Photos open from a smaller frame, like a curtain.
      gsap.utils.toArray<HTMLElement>("[data-reveal-img]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(10% 8% 10% 8% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 0.6 } });
        const img = el.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "bottom top", scrub: 0.6 } });
      });

      // Hero: the photo sinks slowly and the words fade as you scroll away.
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      if (hero) {
        gsap.to("[data-parallax]", { yPercent: 14, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        gsap.to("[data-hero-copy]", { y: -50, opacity: 0.15, ease: "none", scrollTrigger: { trigger: hero, start: "35% top", end: "bottom top", scrub: true } });
      }

      // Background photos that move a little slower than the page.
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const speed = Number(el.dataset.speed) || 0.1;
        gsap.fromTo(el, { yPercent: -speed * 50 }, { yPercent: speed * 50, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });

    // Large screens only: phones keep natural swiping and normal scrolling.
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      // Discover Your Style: scrolling down glides the collection cards sideways.
      const section = document.querySelector<HTMLElement>("[data-hscroll]");
      const stage = section?.querySelector<HTMLElement>("[data-hscroll-stage]");
      const track = section?.querySelector<HTMLElement>("[data-hscroll-track]");
      if (section && stage && track) {
        const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
        if (distance() > 0) {
          gsap.set(track, { overflow: "visible" });
          gsap.set(stage, { position: "sticky", top: headerHeight(), height: `calc(100svh - ${headerHeight()}px)` });
          gsap.set(section, { height: () => window.innerHeight - headerHeight() + distance() });
          gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: { trigger: section, start: () => `top ${headerHeight()}`, end: () => `+=${distance()}`, scrub: 0.8, invalidateOnRefresh: true },
          });
        }
      }

      // Campaign: the section holds while the second chapter's photo rises over the first.
      const campaign = document.querySelector<HTMLElement>("[data-campaign]");
      const campaignStage = campaign?.querySelector<HTMLElement>("[data-campaign-stage]");
      const photos = campaign ? gsap.utils.toArray<HTMLElement>("[data-campaign-photo]", campaign) : [];
      const chapters = campaign ? gsap.utils.toArray<HTMLElement>("[data-campaign-chapter]", campaign) : [];
      if (campaign && campaignStage && photos.length > 1) {
        gsap.set(campaignStage, { position: "sticky", top: headerHeight(), height: `calc(100svh - ${headerHeight()}px)` });
        gsap.set(campaign, { height: () => (window.innerHeight - headerHeight()) * photos.length });
        const timeline = gsap.timeline({ scrollTrigger: { trigger: campaign, start: () => `top ${headerHeight()}`, end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });
        chapters.slice(1).forEach((chapter) => gsap.set(chapter, { opacity: 0.35 }));
        photos.slice(1).forEach((photo, i) => {
          const at = i + 0.15;
          timeline
            .fromTo(photo, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" }, at)
            .fromTo(photo.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 0.9, ease: "none" }, at)
            .to(chapters[i], { opacity: 0.35, duration: 0.3 }, at + 0.2)
            .to(chapters[i + 1] ?? {}, { opacity: 1, duration: 0.3 }, at + 0.2);
        });
        timeline.to({}, { duration: 0.3 });
      }
    });

    return () => mm.revert();
  }, []);

  return null;
}
