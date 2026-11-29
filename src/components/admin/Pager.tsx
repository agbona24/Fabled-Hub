import Link from "next/link";
import { PAGE_SIZE } from "@/lib/orders";

const button = "press grid min-h-11 place-items-center rounded-full border border-plum px-5 text-sm font-semibold text-plum";

// "Previous" and "Next" links that keep the current search and filters.
export function Pager({ path, params, page, total, size = PAGE_SIZE }: { path: string; params: Record<string, string | undefined>; page: number; total: number; size?: number }) {
  const pages = Math.ceil(total / size);
  if (pages <= 1) return null;
  const href = (to: number) => {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries({ ...params, page: to > 1 ? String(to) : undefined })) if (value) query.set(name, value);
    return query.size ? `${path}?${query}` : path;
  };
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3">
      {page > 1 ? <Link href={href(page - 1)} className={button}>← Previous</Link> : <span />}
      <span className="text-sm text-neutral-600">Page {page} of {pages}</span>
      {page < pages ? <Link href={href(page + 1)} className={button}>Next →</Link> : <span />}
    </nav>
  );
}
