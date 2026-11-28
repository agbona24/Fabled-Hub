// Shop text, banner and categories. Once a database is connected, products and
// prices are managed in /admin.

// WhatsApp number in international format, digits only (e.g. "2348012345678").
export const WHATSAPP_NUMBER = "2348169230593";

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Shown at the bottom of every shop page.
export const contact = {
  phone: "+234 816 923 0593",
  // Type your shop address between the quotes. It stays hidden while empty.
  address: "",
};

// "network" can be "TikTok", "Facebook" or "Instagram". Add the page's full link
// as "url" to make it tappable.
export const socials: { network: "Facebook" | "Instagram" | "TikTok"; name: string; url?: string }[] = [
  { network: "TikTok", name: "@modestybyfabled_hub", url: "https://www.tiktok.com/@modestybyfabled_hub" },
  { network: "Instagram", name: "@modestybyfabled_hub", url: "https://www.instagram.com/modestybyfabled_hub/" },
  { network: "Facebook", name: "ModestybyFabledHub", url: "https://www.facebook.com/ModestybyFabledHub/" },
];

export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

// To use a real photo, put it in public/images and change the path below.
// "wide" is for a landscape banner photo with empty space on the left:
// "dark" backgrounds get white text, "light" backgrounds get plum text.
// "photo" is for a busy picture: only the title (top left) and button (bottom left) show.
export type Slide = {
  title: string[];
  text?: string;
  image: string;
  wide?: "dark" | "light" | "photo";
  // Where "Shop Now" goes. Defaults to the full shop.
  href?: string;
};

export const slides: Slide[] = [
  { title: ["Style", "for Every", "Moment"], text: "Chic Wears, Night Wears, Gym Wears & More", image: "/images/hero-satin.jpg", wide: "dark" },
  { title: ["Modest", "and", "Elegant"], text: "Beautiful modesty wears for every occasion", image: "/images/hero-modesty.jpg", wide: "light", href: "/shop?category=modesty" },
  { title: ["Corporate", "Modesty", "Wears"], text: "Smart and elegant looks for work", image: "/images/hero-corporate.jpg", wide: "light", href: "/shop?category=modesty&type=corporate" },
  { title: ["Soft Nights"], image: "/images/hero-night.jpg", wide: "photo", href: "/shop?category=night" },
  { title: ["Cosy", "Holiday", "Mood"], text: "Festive pyjama sets for the season", image: "/images/grinch-mode-pyjama-set.jpg" },
];

export type Category = {
  id: string;
  name: string;
  image: string;
  // Smaller groups inside a category. A product joins one with its "type" field.
  types?: { id: string; name: string }[];
};

export const categories: Category[] = [
  { id: "chic", name: "Chic Wears", image: "/images/cat-chic.jpg" },
  {
    id: "modesty",
    name: "Modesty Wears",
    image: "/images/cat-modesty.jpg",
    types: [
      { id: "khimar", name: "Khimar" },
      { id: "abaya", name: "Abaya" },
      { id: "corporate", name: "Corporate" },
      { id: "hijab", name: "Hijabs" },
    ],
  },
  { id: "night", name: "Night Wears", image: "/images/cat-night.jpg" },
  { id: "gym", name: "Gym Wears", image: "/images/cat-gym.jpg" },
  { id: "casual", name: "Casual Wears", image: "/images/cat-casual.jpg" },
  { id: "accessories", name: "Accessories", image: "/images/cat-accessories.svg" },
];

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
  { id: "new", name: "New Arrivals", includes: (product: Product) => Boolean(product.isNew) },
  { id: "sale", name: "Sale", includes: isOnSale },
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

// Sample text from the design mockup. Replace with a real customer review before launch.
export const review = {
  quote: "The quality is amazing, the fit is perfect and delivery was super fast. I’ll definitely be ordering again!",
  author: "Amaka O.",
  image: "/images/reviewer.svg",
};
