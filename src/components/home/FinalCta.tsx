import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, WhatsAppIcon } from "../icons";

export function FinalCta({ whatsapp }: { whatsapp: string }) {
  return (
    <section className="px-3 md:px-6">
      <div className="relative isolate mx-auto flex min-h-[78svh] max-w-[100rem] items-end overflow-hidden rounded-[2rem] bg-plum text-white md:min-h-[42rem] md:items-center">
        <div data-speed="0.12" className="absolute -inset-y-[8%] inset-x-0 -z-10">
          <Image src="/images/hero-night.jpg" alt="" fill sizes="100vw" className="object-cover object-[72%_center]" />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-plum-dark/95 via-plum-dark/40 to-transparent md:bg-linear-to-r md:from-plum-dark/90 md:via-plum-dark/40" />
        <div className="w-full max-w-2xl p-7 pb-10 md:p-16">
          <p data-reveal className="eyebrow text-rose">Fabled Hub</p>
          <h2 data-reveal className="mt-4 font-serif text-[clamp(2.7rem,6vw,5.4rem)] leading-[0.95] font-semibold">
            Your Next Favourite Outfit <span className="text-rose italic">Is Waiting.</span>
          </h2>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" transitionTypes={["nav-forward"]} className="press flex items-center gap-2 rounded-full bg-ivory px-8 py-4 text-sm font-semibold text-plum shadow-lg hover:bg-white">
              Shop Now <ArrowIcon className="size-4" />
            </Link>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="press flex items-center gap-2 rounded-full border border-white/60 px-6 py-4 text-sm font-semibold text-white hover:bg-white/10">
              <WhatsAppIcon className="size-5" /> Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
