import type { Metadata } from "next";

// Keeps the admin area out of search results.
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-dvh max-w-2xl px-4 py-5">{children}</main>;
}
