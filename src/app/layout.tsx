import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Figtree } from "next/font/google";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { TabBar } from "@/components/Nav";
import { Toast } from "@/components/Toast";
import "./globals.css";

const sans = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"] });
const serif = DM_Serif_Display({ variable: "--font-dm-serif", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body>
        <Suspense>
          <Header />
        </Suspense>
        {children}
        <Suspense>
          <TabBar />
        </Suspense>
        <Toast />
      </body>
    </html>
  );
}
