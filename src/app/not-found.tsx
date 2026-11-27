import Link from "next/link";
import { Page } from "@/components/Page";

export default function NotFound() {
  return (
    <Page className="flex flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="font-serif text-4xl text-plum">Page not found</h1>
      <p className="max-w-xs text-neutral-600">This item may have sold out or moved.</p>
      <Link href="/shop" className="press rounded-full bg-plum px-8 py-3 font-semibold text-white">Browse the shop</Link>
    </Page>
  );
}
