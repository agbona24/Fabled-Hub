import { ViewTransition } from "react";
import { Footer } from "./Footer";

const motion = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page" };

// Wraps each screen so it slides or fades when you move between screens.
// "bleed" lets a screen (the home page) run its sections edge to edge.
export function Page({ children, className = "", bleed = false }: { children: React.ReactNode; className?: string; bleed?: boolean }) {
  return (
    <ViewTransition enter={motion} exit={motion} default="none">
      <main className="pb-20 md:pb-0">
        <div className={bleed ? className : `mx-auto min-h-[70dvh] max-w-6xl ${className}`}>{children}</div>
        <Footer />
      </main>
    </ViewTransition>
  );
}
