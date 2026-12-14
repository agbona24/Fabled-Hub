import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, WhatsAppIcon } from "../icons";

type Chapter = { title: string; text: string; image: string };

// "More Than Fashion. It's Your Confidence." On large screens the section holds still while
// the photos change chapter by chapter (HomeMotion); elsewhere it reads top to bottom.
export function Campaign({ eyebrow, chapters, href, whatsapp }: { eyebrow: string; chapters: Chapter[]; href?: string; whatsapp: string }) {
  return (
    <section data-campaign className="relative bg-plum text-white">
      <div data-campaign-stage className="grid overflow-hidden lg:grid-cols-2">
        <div className="relative min-h-[68svh] overflow-hidden lg:min-h-0">
          {chapters.map((chapter, i) => (
            <figure key={chapter.image} data-campaign-photo={i} data-reveal-img={i === 0 ? "" : undefined} className="absolute inset-0 overflow-hidden">
              <Image src={chapter.image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[72%_center]" />
            </figure>
          ))}
          <div className="absolute inset-0 bg-linear-to-t from-plum/70 via-transparent to-transparent lg:bg-linear-to-r lg:from-transparent lg:via-transparent lg:to-plum/30" />
        </div>

        <div className="relative flex flex-col justify-center px-6 py-14 md:px-12 lg:px-16 lg:py-10 xl:px-24">
          <p data-reveal className="eyebrow text-rose">{eyebrow}</p>
          <h2 className="mt-5 font-serif text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.98] font-semibold">
            <span data-reveal className="block">More Than Fashion.</span>
            <span data-reveal className="block text-rose italic">It&apos;s Your Confidence.</span>
          </h2>
          <ol className="mt-8 grid gap-6 lg:relative lg:min-h-36">
            {chapters.map((chapter, i) => (
              <li key={chapter.title} data-reveal>
                <div data-campaign-chapter={i} className="border-l border-rose/50 pl-5">
                <p className="font-serif text-2xl font-semibold"><span className="mr-2 text-base text-rose italic">0{i + 1}</span>{chapter.title}</p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">{chapter.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div data-reveal className="mt-10">
            {href ? (
              <Link href={href} transitionTypes={["nav-forward"]} className="press inline-flex items-center gap-2 rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold text-plum hover:bg-white">
                Shop This Collection <ArrowIcon className="size-4" />
              </Link>
            ) : (
              // No pieces online yet: ask the shop directly rather than open an empty page.
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="press inline-flex items-center gap-2 rounded-full bg-ivory px-7 py-3.5 text-sm font-semibold text-plum hover:bg-white">
                <WhatsAppIcon className="size-5" /> Ask About This Collection
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
