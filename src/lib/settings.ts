import { contact, socials, WHATSAPP_NUMBER } from "./data";

export const NETWORKS = [
  { key: "tiktok", name: "TikTok", host: "tiktok.com" },
  { key: "instagram", name: "Instagram", host: "instagram.com" },
  { key: "facebook", name: "Facebook", host: "facebook.com" },
] as const;

// Shop contact details, editable in Admin → Settings. An empty value hides that row.
export type ShopSettings = {
  whatsapp: string; // digits only, e.g. 2348012345678
  phone: string;
  address: string;
  tiktok: string;
  instagram: string;
  facebook: string;
};

const link = (network: string) => socials.find((s) => s.network === network)?.url ?? "";

// Used until the settings are saved in the admin.
export const defaultSettings: ShopSettings = {
  whatsapp: WHATSAPP_NUMBER,
  phone: contact.phone,
  address: contact.address,
  tiktok: link("TikTok"),
  instagram: link("Instagram"),
  facebook: link("Facebook"),
};

// The name shown beside a social link, taken from the end of its address.
export function handle(url: string, key: string) {
  const last = new URL(url).pathname.split("/").filter(Boolean).pop() ?? "";
  if (!last || last === "profile.php") return "Fabled Hub";
  const name = decodeURIComponent(last);
  return key === "facebook" || name.startsWith("@") ? name : `@${name}`;
}
