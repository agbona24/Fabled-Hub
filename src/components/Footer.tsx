"use client";

import Link from "next/link";
import { categories, shopPath } from "@/lib/data";
import { internationalNumber } from "@/lib/phone";
import { handle, NETWORKS } from "@/lib/settings";
import { FacebookIcon, InstagramIcon, PhoneIcon, PinIcon, TikTokIcon, WhatsAppIcon } from "./icons";
import { useSettings, useWhatsApp } from "./SettingsProvider";

const icons = { Facebook: FacebookIcon, Instagram: InstagramIcon, TikTok: TikTokIcon };

export function Footer() {
  const settings = useSettings();
  const whatsapp = useWhatsApp();
  const { phone, address } = settings;
  const rows = [
    { label: "WhatsApp us", text: phone && internationalNumber(phone) === settings.whatsapp ? phone : `+${settings.whatsapp}`, href: whatsapp("Hello Fabled Hub, I have a question."), Icon: WhatsAppIcon },
    ...(phone ? [{ label: "Call us", text: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}`, Icon: PhoneIcon }] : []),
    ...(address ? [{ label: "Visit us", text: address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, Icon: PinIcon }] : []),
  ];
  const socials = NETWORKS.filter(({ key }) => settings[key]);

  const linkRow = "press flex items-center gap-3";
  const iconWrap = "grid size-9 shrink-0 place-items-center rounded-full border border-white/20";

  return (
    <footer className="mt-16 bg-plum text-white md:mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.3fr_1fr_1.2fr_1.2fr] md:px-8 md:py-16">
        <section>
          <p className="font-serif text-3xl font-semibold">Fabled Hub</p>
          <p className="eyebrow mt-2 text-rose">Fashion · Comfort · Confidence</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">Chic wears, modest wears, night wears and gym essentials for women. Order easily on WhatsApp.</p>
        </section>

        <section>
          <h2 className="eyebrow text-rose">Shop</h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            <li><Link href="/shop" className="text-white/85 hover:text-white">All pieces</Link></li>
            {categories.map((c) => (
              <li key={c.id}><Link href={shopPath(c.id)} className="text-white/85 hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="eyebrow text-rose">Contact Us</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {rows.map(({ label, text, href, Icon }) => (
              <li key={label}>
                <a href={href} target={href.startsWith("tel:") ? undefined : "_blank"} rel="noopener noreferrer" className={linkRow}>
                  <span className={iconWrap}>
                    <Icon className="size-[1.1rem]" />
                  </span>
                  <span>
                    <span className="block text-xs text-rose">{label}</span>
                    <span className="text-sm font-semibold">{text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {socials.length > 0 && (
          <section>
            <h2 className="eyebrow text-rose">Follow Us</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {socials.map(({ key, name }) => {
                const Icon = icons[name];
                return (
                  <li key={key}>
                    <a href={settings[key]} target="_blank" rel="noopener noreferrer" className={linkRow}>
                      <span className={iconWrap}>
                        <Icon className="size-[1.1rem]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-rose">{name}</span>
                        <span className="text-sm font-semibold break-all">{handle(settings[key], key)}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
      <p className="border-t border-white/15 px-5 py-5 text-center text-xs text-white/60">© Fabled Hub · Fashion · Comfort · Confidence</p>
    </footer>
  );
}
