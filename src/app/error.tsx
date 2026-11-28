"use client";

import { useWhatsApp } from "@/components/SettingsProvider";

export default function ErrorScreen({ retry }: { error: unknown; retry: () => void }) {
  const whatsappLink = useWhatsApp();
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-sm flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="font-serif text-3xl text-plum">Something went wrong</h1>
      <p className="text-neutral-600">Please try again. You can also order directly on WhatsApp.</p>
      <button type="button" onClick={() => retry()} className="press rounded-full bg-plum px-8 py-3 font-semibold text-white">Try again</button>
      <a href={whatsappLink("Hello Fabled Hub, I would like to place an order.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-plum underline">Chat on WhatsApp</a>
    </main>
  );
}
