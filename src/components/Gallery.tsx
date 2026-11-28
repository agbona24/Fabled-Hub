"use client";

import Image from "next/image";
import { useRef, useState, ViewTransition } from "react";
import { BackIcon } from "./icons";

// Product photos that can be swiped, tapped through with thumbnails, or moved with arrows.
export function Gallery({ productId, name, photos }: { productId: string; name: string; photos: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = photos.length > 1;

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const arrow = "press absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-plum shadow md:grid disabled:opacity-0";

  return (
    <div aria-roledescription={many ? "carousel" : undefined}>
      <div className="relative">
        <div className="zoom-out-frame">
          <div
            ref={track}
            onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-3xl"
          >
            {photos.map((photo, i) => {
              const frame = (
                <div className="relative aspect-3/4 max-h-[68dvh] w-full overflow-hidden rounded-3xl bg-blush">
                  <Image src={photo} alt={many ? `${name}, photo ${i + 1} of ${photos.length}` : name} fill preload={i === 0} sizes="(min-width: 768px) 560px, 100vw" className="object-contain" />
                </div>
              );
              return (
                <div key={photo} className="w-full shrink-0 snap-center">
                  {i === 0 ? <ViewTransition name={`photo-${productId}`} share="morph" default="none">{frame}</ViewTransition> : frame}
                </div>
              );
            })}
          </div>
        </div>
        {many && (
          <>
            <button type="button" onClick={() => show(index - 1)} disabled={index === 0} aria-label="Previous photo" className={`${arrow} left-3`}>
              <BackIcon className="size-6" />
            </button>
            <button type="button" onClick={() => show(index + 1)} disabled={index === photos.length - 1} aria-label="Next photo" className={`${arrow} right-3`}>
              <BackIcon className="size-6 rotate-180" />
            </button>
            <span aria-live="polite" className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">{index + 1} / {photos.length}</span>
          </>
        )}
      </div>
      {many && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-0.5">
          {photos.map((photo, i) => (
            <button key={photo} type="button" onClick={() => show(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className={`press relative h-18 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-blush ${i === index ? "border-plum" : "border-transparent"}`}>
              <Image src={photo} alt="" fill sizes="56px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
