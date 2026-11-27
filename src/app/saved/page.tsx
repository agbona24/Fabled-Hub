import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { SavedList } from "@/components/SavedList";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <Page className="px-4 pt-4">
      <h1 className="mb-4 text-2xl font-bold text-plum">Saved Items</h1>
      <SavedList />
    </Page>
  );
}
