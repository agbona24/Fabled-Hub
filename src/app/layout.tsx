import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { ProductsProvider } from "@/components/ProductsProvider";
import { SettingsProvider } from "@/components/SettingsProvider";
import { TabBar } from "@/components/Nav";
import { Toast } from "@/components/Toast";
import { QuickView } from "@/components/QuickView";
import { SearchDialog } from "@/components/SearchDialog";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getProducts } from "@/lib/server/products";
import { getSettings } from "@/lib/server/settings";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo";
import "./globals.css";

const sans = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"] });
const serif = Cormorant_Garamond({ variable: "--font-cormorant", weight: ["500", "600"], style: ["normal", "italic"], subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  // The public address of the site, used for link previews. Set SITE_URL when publishing.
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: "%s | Fabled Hub" },
  description: HOME_DESCRIPTION,
  // Lets iPhones open the site full screen from the home screen.
  appleWebApp: { capable: true, title: "Fabled Hub", statusBarStyle: "default" },
  icons: { apple: "/icons/icon-180.png" },
};

export const viewport: Viewport = {
  themeColor: "#fbf6f0",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);

  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body>
        <SmoothScroll />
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
            <SearchDialog />
            <QuickView />
          </ProductsProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
