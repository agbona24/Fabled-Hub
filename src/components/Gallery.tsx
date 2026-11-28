"use client";

import Image from "next/image";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { parseVideo, type Video } from "@/lib/video";
import { BackIcon, PlayIcon } from "./icons";

// The player is loaded only after the play button is tapped, to save the shopper's data.
function VideoSlide({ video, poster, name, active }: { video: Video; poster: string; name: string; active: boolean }) {
  const [playing, setPlaying] = useState(false);
  // Stops the sound when the shopper swipes away or opens another screen.
  if (playing && !active) setPlaying(false);
  useEffect(() => () => setPlaying(false), []);

  return (
    <div className="relative aspect-3/4 max-h-[68dvh] w-full overflow-hidden rounded-3xl bg-black">
      {!playing ? (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video of ${name}`} tabIndex={active ? 0 : -1} className="absolute inset-0 grid place-items-center">
          <Image src={poster} alt="" fill sizes="(min-width: 768px) 560px, 100vw" className="object-contain opacity-70" />
          <span className="press relative grid size-20 place-items-center rounded-full bg-white/95 text-plum shadow-xl">
            <PlayIcon className="size-9 translate-x-0.5" />
          </span>
          <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">Watch video</span>
        </button>
      ) : video.kind === "file" ? (
        <video src={video.src} poster={poster} controls autoPlay playsInline className="absolute inset-0 size-full object-contain">
          <a href={video.src}>Open the video</a>
        </video>
      ) : (
        <iframe src={video.src} title={`${video.provider} video of ${name}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 size-full border-0" />
      )}
    </div>
  );
}

// Product photos (and a video) that can be swiped, tapped through with thumbnails, or moved with arrows.
export function Gallery({ productId, name, photos, video: link }: { productId: string; name: string; photos: string[]; video?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const video = link ? parseVideo(link) : null;
  // The video comes straight after the main photo.
  const slides: { photo: string; video?: Video }[] = photos.map((photo) => ({ photo }));
  if (video) slides.splice(1, 0, { photo: photos[0], video });
  const many = slides.length > 1;

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const arrow = "press absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-plum shadow md:grid disabled:opacity-0";
  const photoNumber = (photo: string) => photos.indexOf(photo) + 1;

  return (
    <div aria-roledescription={many ? "carousel" : undefined}>
      <div className="relative">
        <div className="zoom-out-frame">
          <div
            ref={track}
            onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-3xl"
          >
            {slides.map((slide, i) => {
              const frame = slide.video ? (
                <VideoSlide video={slide.video} poster={slide.photo} name={name} active={i === index} />
              ) : (
                <div className="relative aspect-3/4 max-h-[68dvh] w-full overflow-hidden rounded-3xl bg-blush">
                  <Image src={slide.photo} alt={photos.length > 1 ? `${name}, photo ${photoNumber(slide.photo)} of ${photos.length}` : name} fill preload={i === 0} sizes="(min-width: 768px) 560px, 100vw" className="object-contain" />
                </div>
              );
              return (
                <div key={slide.video ? "video" : slide.photo} className="w-full shrink-0 snap-center">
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
            <button type="button" onClick={() => show(index + 1)} disabled={index === slides.length - 1} aria-label="Next photo" className={`${arrow} right-3`}>
              <BackIcon className="size-6 rotate-180" />
            </button>
            {/* At the top, so it does not cover a video's controls. */}
            <span aria-live="polite" className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">{index + 1} / {slides.length}</span>
          </>
        )}
      </div>
      {many && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-0.5">
          {slides.map((slide, i) => (
            <button key={slide.video ? "video" : slide.photo} type="button" onClick={() => show(i)} aria-label={slide.video ? "Show video" : `Show photo ${photoNumber(slide.photo)}`} aria-current={i === index} className={`press relative h-18 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-blush ${i === index ? "border-plum" : "border-transparent"}`}>
              <Image src={slide.photo} alt="" fill sizes="56px" className="object-contain" />
              {slide.video && (
                <span className="absolute inset-0 grid place-items-center bg-black/40 text-white">
                  <PlayIcon className="size-6" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
