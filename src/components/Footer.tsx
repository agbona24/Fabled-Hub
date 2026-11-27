import { contact, socials, whatsappLink } from "@/lib/data";
import { FacebookIcon, InstagramIcon, PhoneIcon, PinIcon, TikTokIcon, WhatsAppIcon } from "./icons";

const icons = { Facebook: FacebookIcon, Instagram: InstagramIcon, TikTok: TikTokIcon };

export function Footer() {
  const rows = [
    { label: "WhatsApp us", text: contact.phone, href: whatsappLink("Hello Fabled Hub, I have a question."), Icon: WhatsAppIcon },
    { label: "Call us", text: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, Icon: PhoneIcon },
    ...(contact.address ? [{ label: "Visit us", text: contact.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`, Icon: PinIcon }] : []),
  ];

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

        <section>
          <h2 className="font-serif text-2xl">Follow Us</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {socials.map(({ network, name, url }) => {
              const Icon = icons[network];
              const content = (
                <>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-rose">{network}</span>
                    <span className="font-semibold">{name}</span>
                  </span>
                </>
              );
              return (
                <li key={network}>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="press flex items-center gap-3">{content}</a>
                  ) : (
                    <span className="flex items-center gap-3">{content}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <p className="mt-8 border-t border-white/20 pt-4 text-center text-xs text-rose">Fabled Hub • Fashion • Comfort • Confidence</p>
    </footer>
  );
}
