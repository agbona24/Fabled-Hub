import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Figtree } from "next/font/google";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { ProductsProvider } from "@/components/ProductsProvider";
import { SettingsProvider } from "@/components/SettingsProvider";
import { TabBar } from "@/components/Nav";
import { Toast } from "@/components/Toast";
import { getProducts } from "@/lib/server/products";
import { getSettings } from "@/lib/server/settings";
import "./globals.css";

const sans = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"] });
const serif = DM_Serif_Display({ variable: "--font-dm-serif", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  // The public address of the site, used for link previews. Set SITE_URL when publishing.
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Fabled Hub | Fashion, Comfort, Confidence", template: "%s | Fabled Hub" },
  description: "Shop chic wears, night wears, gym wears and more. Order easily on WhatsApp.",
  // Lets iPhones open the site full screen from the home screen.
  appleWebApp: { capable: true, title: "Fabled Hub", statusBarStyle: "default" },
  icons: { apple: "/icons/icon-180.png" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);

  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body>
        <SettingsProvider settings={settings}>
          <ProductsProvider products={products}>
            <Suspense>
              <Header />
            </Suspense>
            {children}
            <Suspense>
              <TabBar />
            </Suspense>
            <Toast />
          </ProductsProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
