import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Your Cart" };

export default function CartPage() {
  return (
    <Page className="px-4 pt-4">
      <h1 className="mb-4 text-2xl font-bold text-plum">Your Cart</h1>
      <CartView />
    </Page>
  );
}
