"use client";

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

  return (
    <footer className="mt-10 bg-plum px-5 py-8 text-white md:rounded-2xl">
      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="font-serif text-2xl">Contact Us</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {rows.map(({ label, text, href, Icon }) => (
              <li key={label}>
                <a href={href} target={href.startsWith("tel:") ? undefined : "_blank"} rel="noopener noreferrer" className="press flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-rose">{label}</span>
                    <span className="font-semibold">{text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {socials.length > 0 && (
          <section>
            <h2 className="font-serif text-2xl">Follow Us</h2>
            <ul className="mt-3 flex flex-col gap-3">
              {socials.map(({ key, name }) => {
                const Icon = icons[name];
                return (
                  <li key={key}>
                    <a href={settings[key]} target="_blank" rel="noopener noreferrer" className="press flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-rose">{name}</span>
                        <span className="font-semibold break-all">{handle(settings[key], key)}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
      <p className="mt-8 border-t border-white/20 pt-4 text-center text-xs text-rose">Fabled Hub • Fashion • Comfort • Confidence</p>
    </footer>
  );
}
