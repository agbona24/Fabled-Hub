"use client";

import type { Product } from "@/lib/data";
import { useHydrated } from "@/lib/store";
import { BellIcon } from "./icons";
import { useWhatsApp } from "./SettingsProvider";

// For sold-out items: sends a WhatsApp message asking to be told when it returns.
export function NotifyMe({ product, size = "", className = "" }: { product: Product; size?: string; className?: string }) {
  // The full product link needs the site's address, known only in the browser.
  const whatsappLink = useWhatsApp();
  const origin = useHydrated() ? window.location.origin : "";
  const message = `Hello Fabled Hub, please notify me when this is back in stock: ${product.name}${size ? ` (Size ${size})` : ""}\n${origin}/product/${product.id}`;
  return (
    <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={`press flex items-center justify-center gap-1.5 rounded-full border-2 border-plum bg-white font-semibold whitespace-nowrap text-plum ${className}`}>
      <BellIcon className="size-4" />
      Notify Me
    </a>
  );
}
