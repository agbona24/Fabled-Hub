"use client";

import { createContext, useContext } from "react";
import { whatsappUrl } from "@/lib/phone";
import { defaultSettings, type ShopSettings } from "@/lib/settings";

const SettingsContext = createContext<ShopSettings>(defaultSettings);

// Hands the shop's contact details to every screen.
export function SettingsProvider({ settings, children }: { settings: ShopSettings; children: React.ReactNode }) {
  return <SettingsContext value={settings}>{children}</SettingsContext>;
}

export function useSettings() {
  return useContext(SettingsContext);
}

// Builds a link that opens a WhatsApp chat with the shop.
export function useWhatsApp() {
  const { whatsapp } = useSettings();
  return (message: string) => whatsappUrl(whatsapp, message);
}
