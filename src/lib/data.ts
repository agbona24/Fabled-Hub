// Shop text, banner and categories. Once a database is connected, products and
// prices are managed in /admin.

// Contact details and social links are edited in Admin → Settings.
// The values here are used until they are saved there.

// WhatsApp number in international format, digits only (e.g. "2348012345678").
export const WHATSAPP_NUMBER = "2348169230593";

export const contact = {
  phone: "+234 816 923 0593",
  // Type your shop address between the quotes. It stays hidden while empty.
  address: "",
};

export const socials: { network: "Facebook" | "Instagram" | "TikTok"; name: string; url?: string }[] = [
  { network: "TikTok", name: "@modestybyfabled_hub", url: "https://www.tiktok.com/@modestybyfabled_hub" },
  { network: "Instagram", name: "@modestybyfabled_hub", url: "https://www.instagram.com/modestybyfabled_hub/" },
  { network: "Facebook", name: "ModestybyFabledHub", url: "https://www.facebook.com/ModestybyFabledHub/" },
];

export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

// Home page "Shop the Look": styled photos with a marker on each item that is for sale.
// "x" and "y" place the marker, as percentages from the photo's left and top edges.
// "width" and "height" are the photo's size in pixels, so markers stay on the right spot.
// A look only shows while all of its products are in the shop.
export type Look = {
  id: string;
  title: string;
  image: string;
  width: number;
  height: number;
  items: { productId: string; label: string; x: number; y: number }[];
};

export const looks: Look[] = [
  { id: "date-night", title: "Date Night", image: "/images/front/black-floral-mesh-dress.jpg", width: 624, height: 1240, items: [{ productId: "black-floral-mesh-dress", label: "Mesh dress", x: 55, y: 50 }] },
  { id: "studio-pink", title: "Studio Session", image: "/images/front/pink-open-back-jumpsuit.jpg", width: 638, height: 1022, items: [{ productId: "pink-open-back-jumpsuit", label: "Jumpsuit", x: 47, y: 42 }] },
  { id: "weekend-romance", title: "Weekend Romance", image: "/images/heart-print-tiered-dress.jpg", width: 812, height: 1080, items: [{ productId: "heart-print-tiered-dress", label: "Tiered dress", x: 72, y: 56 }] },
  { id: "morning-run", title: "Morning Run", image: "/images/front/blue-ombre-gym-set.jpg", width: 612, height: 1236, items: [{ productId: "blue-ombre-gym-set", label: "Gym set", x: 51, y: 44 }] },
  { id: "slow-sunday", title: "Slow Sunday", image: "/images/front/cream-floral-sleep-set.jpg", width: 458, height: 1276, items: [{ productId: "cream-floral-sleep-set", label: "Sleep set", x: 43, y: 41 }] },
  { id: "lilac-hour", title: "Lilac Hour", image: "/images/front/lilac-tee-and-shorts-set.jpg", width: 622, height: 1240, items: [{ productId: "lilac-tee-and-shorts-set", label: "Tee and shorts", x: 50, y: 40 }] },
];

// "title" and "intro" appear on the category's own page and in search results.
type Section = { id: string; name: string; title: string; intro: string };

export type Category = Section & {
  image: string;
  // Smaller groups inside a category. A product joins one with its "type" field.
  types?: Section[];
};

export const categories: Category[] = [
  { id: "chic", name: "Chic Wears", image: "/images/cat-chic.jpg", title: "Chic Wears for Women", intro: "Stylish dresses and outfits for women, for outings, parties and everyday elegance. Order on WhatsApp." },
  {
    id: "modesty",
    name: "Modesty Wears",
    image: "/images/cat-modesty.jpg",
    title: "Modest Wear for Women",
    intro: "Modest outfits for women: khimars, abayas, hijabs and smart corporate looks. Order on WhatsApp.",
    types: [
      { id: "khimar", name: "Khimar", title: "Khimars and Khimar Gowns", intro: "Flowing khimars that give full, comfortable coverage for prayer, outings and everyday wear." },
      { id: "abaya", name: "Abaya", title: "Abayas for Women", intro: "Abayas for women who love an elegant, modest look for events, worship and daily wear." },
      { id: "corporate", name: "Corporate", title: "Corporate Modest Wear for Women", intro: "Smart, modest outfits for the office, meetings and professional occasions." },
      { id: "hijab", name: "Hijabs", title: "Hijabs for Women", intro: "Hijabs to complete your modest outfits, for work, school and special days." },
    ],
  },
  { id: "night", name: "Night Wears", image: "/images/cat-night.jpg", title: "Night Wear and Pyjama Sets for Women", intro: "Soft pyjama sets and sleepwear for women, made for restful nights and relaxed mornings." },
  { id: "gym", name: "Gym Wears", image: "/images/cat-gym.jpg", title: "Gym Wear for Women", intro: "Women's activewear sets, jumpsuits and rompers for workouts and active days." },
  { id: "casual", name: "Casual Wears", image: "/images/cat-casual.jpg", title: "Casual Wear for Women", intro: "Easy everyday pieces for women that you can dress up or down." },
  { id: "accessories", name: "Accessories", image: "/images/cat-accessories.svg", title: "Women's Fashion Accessories", intro: "Accessories to finish your look." },
];

// The address of a category's page, e.g. /shop/modesty/abaya.
export function shopPath(category?: string, type?: string) {
  return ["/shop", category, type].filter(Boolean).join("/");
}

// PLACEHOLDER SIZES: change these to the sizes you actually stock.
export const DEFAULT_SIZES = ["S", "M", "L", "XL", "XXL"];

// A product can list its own sizes, e.g. sizes: ["8", "10", "12"]. Use [] if it has none.
export function sizesFor(product: Product) {
  return product.sizes ?? DEFAULT_SIZES;
}

export type Product = {
  id: string;
  name: string;
  category: string;
  // For categories with types, e.g. category: "modesty", type: "abaya".
  type?: string;
  image: string;
  // Optional larger photo (e.g. front and back), opened when the picture is tapped.
  fullImage?: string;
  // Extra photos uploaded in the admin. When set, these replace fullImage.
  photos?: string[];
  // Fabric, fit and occasion, shown on the product page and used by search engines.
  description?: string;
  // A link to a video on YouTube, TikTok, Instagram or Facebook, or to an .mp4 file.
  video?: string;
  // Shown under "Bestsellers" on the homepage. "View All" shows every product.
  bestseller?: boolean;
  // Prices in naira. Without a price, the site shows "Price on request".
  price?: number;
  // Optional earlier price, shown crossed out with the discount.
  oldPrice?: number;
  sizes?: string[];
  // Units available. Not set = stock is not tracked; 0 = out of stock.
  stock?: number;
  // Added in the admin within the last 30 days.
  isNew?: boolean;
};

// Every photo of a product, main photo first.
export const MAX_EXTRA_PHOTOS = 7;
export function galleryFor(product: Product) {
  const extras = product.photos ?? (product.fullImage ? [product.fullImage] : []);
  return [...new Set([product.image, ...extras])];
}

export function isOnSale(product: Product) {
  return Boolean(product.price && product.oldPrice && product.oldPrice > product.price);
}

// Shop filters that gather products from every category.
export const collections = [
  { id: "new", name: "New Arrivals", title: "New Arrivals in Women's Fashion", intro: "The latest pieces added to Fabled Hub.", includes: (product: Product) => Boolean(product.isNew) },
  { id: "sale", name: "Sale", title: "Women's Fashion on Sale", intro: "Pieces with reduced prices, while stock lasts.", includes: isOnSale },
];

// Starting catalog with DUMMY PRICES. Used until a database is connected, and
// copied into it by `npm run db:setup`.
export const seedProducts: Product[] = [
  { id: "heart-print-tiered-dress", name: "Heart Print Tiered Dress", category: "chic", image: "/images/heart-print-tiered-dress.jpg", bestseller: true, price: 18500 },
  { id: "pink-lightning-pyjama-set", name: "Pink Lightning Pyjama Set", category: "night", image: "/images/pink-lightning-pyjama-set.jpg", bestseller: true, price: 15000 },
  { id: "red-heart-pyjama-set", name: "Red Heart Pyjama Set", category: "night", image: "/images/red-heart-pyjama-set.jpg", price: 15000 },
  { id: "grinch-mode-pyjama-set", name: "Grinch Mode Pyjama Set", category: "night", image: "/images/grinch-mode-pyjama-set.jpg", price: 17500 },
  { id: "black-floral-mesh-dress", name: "Black Floral Mesh Dress", category: "chic", image: "/images/front/black-floral-mesh-dress.jpg", fullImage: "/images/black-floral-mesh-dress.jpg", price: 16500 },
  { id: "cream-floral-sleep-set", name: "Cream Floral Sleep Set", category: "night", image: "/images/front/cream-floral-sleep-set.jpg", fullImage: "/images/cream-floral-sleep-set.jpg", price: 12500 },
  { id: "pink-open-back-jumpsuit", name: "Pink Open-Back Jumpsuit", category: "gym", image: "/images/front/pink-open-back-jumpsuit.jpg", fullImage: "/images/pink-open-back-jumpsuit.jpg", bestseller: true, price: 19500 },
  { id: "blue-ombre-gym-set", name: "Blue Ombre Gym Set", category: "gym", image: "/images/front/blue-ombre-gym-set.jpg", fullImage: "/images/blue-ombre-gym-set.jpg", bestseller: true, price: 17000 },
  { id: "green-ombre-gym-set", name: "Green Ombre Gym Set", category: "gym", image: "/images/front/green-ombre-gym-set.jpg", fullImage: "/images/green-ombre-gym-set.jpg", price: 17000 },
  { id: "lilac-tee-and-shorts-set", name: "Lilac Tee and Shorts Set", category: "gym", image: "/images/front/lilac-tee-and-shorts-set.jpg", fullImage: "/images/lilac-tee-and-shorts-set.jpg", price: 14500 },
  { id: "blue-open-back-romper", name: "Blue Open-Back Romper", category: "gym", image: "/images/front/blue-open-back-romper.jpg", fullImage: "/images/blue-open-back-romper.jpg", price: 13500 },
  { id: "mauve-open-back-romper", name: "Mauve Open-Back Romper", category: "gym", image: "/images/front/mauve-open-back-romper.jpg", fullImage: "/images/mauve-open-back-romper.jpg", price: 13500 },
  { id: "brown-shaping-bodysuit", name: "Brown Shaping Bodysuit", category: "casual", image: "/images/front/brown-shaping-bodysuit.jpg", fullImage: "/images/brown-shaping-bodysuit.jpg", price: 11000 },
];
