import { ViewTransition } from "react";

const motion = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page" };

// Wraps each screen so it slides or fades when you move between screens.
export function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <ViewTransition enter={motion} exit={motion} default="none">
      <main className={`mx-auto min-h-[70dvh] max-w-6xl pb-28 md:pb-10 ${className}`}>{children}</main>
    </ViewTransition>
  );
}
