import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/Page";
import { ShopBrowser } from "@/components/ShopBrowser";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <Page className="px-4 pt-4">
      <h1 className="sr-only">Shop</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-blush" />}>
        <ShopBrowser />
      </Suspense>
    </Page>
  );
}
