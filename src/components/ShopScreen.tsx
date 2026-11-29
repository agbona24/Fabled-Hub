import { crumbsFor, breadcrumbData } from "@/lib/seo";
import { JsonLd } from "./JsonLd";
import { Page } from "./Page";
import { ShopBrowser } from "./ShopBrowser";

// The shop, either showing everything or one category's own page.
export function ShopScreen({ section, selected, selectedType }: { section?: { title: string; intro: string }; selected?: string; selectedType?: string }) {
  return (
    <Page className="px-4 pt-4">
      {section ? (
        <header className="mb-3">
          <JsonLd data={breadcrumbData(crumbsFor(selected, selectedType))} />
          <h1 className="font-serif text-2xl text-plum md:text-3xl">{section.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">{section.intro}</p>
        </header>
      ) : (
        <h1 className="sr-only">Shop women&apos;s fashion</h1>
      )}
      <ShopBrowser selected={selected} selectedType={selectedType} />
    </Page>
  );
}
