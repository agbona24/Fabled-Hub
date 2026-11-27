import { ViewTransition } from "react";
import { Footer } from "./Footer";

const motion = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page" };

// Wraps each screen so it slides or fades when you move between screens.
export function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <ViewTransition enter={motion} exit={motion} default="none">
      <main className="mx-auto max-w-6xl pb-24 md:pb-6">
        <div className={`min-h-[70dvh] ${className}`}>{children}</div>
        <Footer />
      </main>
    </ViewTransition>
  );
}
