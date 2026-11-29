import "server-only";
import { randomBytes } from "node:crypto";
import { categories } from "@/lib/data";
import { internationalNumber } from "@/lib/phone";
import { NETWORKS, type ShopSettings } from "@/lib/settings";
import { parseVideo } from "@/lib/video";

const MAX_PRICE = 100_000_000;
export const MAX_IMAGE_BYTES = 1_800_000;

// A message that is safe to show to the admin.
export class FormError extends Error {}

export function text(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

// Accepts "18500", "18,500" or "₦18,500". Empty means no price.
export function parsePrice(value: string, label: string) {
  const digits = value.replace(/[₦,\s]/g, "");
  if (!digits) return null;
  const amount = Number(digits);
  if (!/^\d+$/.test(digits) || amount < 1 || amount > MAX_PRICE) {
    throw new FormError(`${label}: enter a whole number of naira, for example 18500.`);
  }
  return amount;
}

// Empty means stock is not tracked.
export function parseStock(value: string, label: string) {
  if (!value) return null;
  if (!/^\d{1,5}$/.test(value)) throw new FormError(`${label}: stock must be a whole number from 0 to 99999.`);
  return Number(value);
}

export function checkOldPrice(price: number | null, oldPrice: number | null, label: string) {
  if (oldPrice !== null && (price === null || oldPrice <= price)) {
    throw new FormError(`${label}: the old price must be higher than the current price.`);
  }
}

export function parseProduct(form: FormData) {
  const name = text(form, "name");
  if (!name || name.length > 150) throw new FormError("Enter a product name (up to 150 characters).");

  // The category field is "category" or "category/type".
  const [categoryId, typeId] = text(form, "category").split("/");
  const category = categories.find((c) => c.id === categoryId);
  if (!category || (typeId && !category.types?.some((t) => t.id === typeId))) throw new FormError("Choose a category.");

  const price = parsePrice(text(form, "price"), "Price");
  const oldPrice = parsePrice(text(form, "oldPrice"), "Old price");
  checkOldPrice(price, oldPrice, "Old price");

  let sizes: string | null = null; // default sizes
  if (form.get("noSizes")) sizes = "";
  else if (text(form, "sizes")) {
    const list = [...new Set(text(form, "sizes").split(",").map((s) => s.trim()).filter(Boolean))];
    if (list.some((s) => s.length > 20 || s.includes(":"))) throw new FormError("Each size must be short and cannot contain a colon.");
    sizes = list.join(",");
    if (sizes.length > 255) throw new FormError("The list of sizes is too long.");
  }

  const description = String(form.get("description") ?? "").replace(/\r\n?/g, "\n").trim();
  if (description.length > 2000) throw new FormError("The description is too long (up to 2000 characters).");

  const video = text(form, "video");
  if (video && (video.length > 500 || !parseVideo(video))) {
    throw new FormError("Video: paste the full link to a YouTube, TikTok, Instagram or Facebook video, or an .mp4 link. Short vm.tiktok.com links do not work: open the video and copy the address from the browser.");
  }

  return { name, category: category.id, type: typeId || null, price, oldPrice, sizes, video: video || null, description: description || null, bestseller: form.get("bestseller") ? 1 : 0, hidden: form.get("hidden") ? 1 : 0 };
}

export function parseOrderDetails(form: FormData) {
  const fee = text(form, "deliveryFee").replace(/[₦,\s]/g, "");
  // Zero is allowed: free delivery.
  if (fee && (!/^\d{1,8}$/.test(fee) || Number(fee) > MAX_PRICE)) throw new FormError("Delivery fee: enter a whole number of naira, for example 2500.");
  const note = String(form.get("note") ?? "").replace(/\r\n?/g, "\n").trim();
  if (note.length > 1000) throw new FormError("The note is too long (up to 1000 characters).");
  return { deliveryFee: fee ? Number(fee) : null, paid: Boolean(form.get("paid")), note };
}

// Accepts a full link, with or without "https://". Empty hides the network.
function parseLink(value: string, name: string, host: string) {
  if (!value) return "";
  let url: URL | null = null;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {}
  const matches = url && (url.hostname === host || url.hostname.endsWith(`.${host}`));
  if (!url || !matches || url.username || url.pathname === "/") throw new FormError(`${name}: paste the full link to your page, for example https://www.${host}/yourname`);
  url.protocol = "https:";
  if (url.href.length > 500) throw new FormError(`${name}: that link is too long.`);
  return url.href;
}

export function parseSettings(form: FormData): ShopSettings {
  const whatsapp = internationalNumber(text(form, "whatsapp"));
  if (!/^[1-9]\d{9,14}$/.test(whatsapp)) throw new FormError("WhatsApp: enter the full number, for example 0816 923 0593 or +234 816 923 0593.");
  const phone = text(form, "phone");
  if (phone && !/^[+\d][\d\s()-]{6,29}$/.test(phone)) throw new FormError("Phone: use digits, spaces and an optional + only.");
  const address = text(form, "address").replace(/\s+/g, " ");
  if (address.length > 300) throw new FormError("The address is too long.");
  const [tiktok, instagram, facebook] = NETWORKS.map(({ key, name, host }) => parseLink(text(form, key), name, host));
  return { whatsapp, phone, address, tiktok, instagram, facebook };
}

// Checks the file's first bytes rather than trusting its name or declared type.
function imageType(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function parseImage(form: FormData, name: string) {
  const file = form.get(name);
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_IMAGE_BYTES) throw new FormError("That photo is too large. Try a smaller one.");
  const data = Buffer.from(await file.arrayBuffer());
  const mime = imageType(data);
  if (!mime) throw new FormError("Photos must be JPG, PNG or WebP.");
  return { id: randomBytes(16).toString("hex"), mime, data };
}

export async function parseImages(form: FormData, name: string) {
  const uploads = [];
  for (const file of form.getAll(name)) {
    const single = new FormData();
    single.set(name, file);
    const upload = await parseImage(single, name);
    if (upload) uploads.push(upload);
  }
  return uploads;
}

export function slugify(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "product";
}
