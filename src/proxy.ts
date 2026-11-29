import { NextResponse, type NextRequest } from "next/server";

// Sends old shop links such as /shop?category=modesty&type=abaya to the category's own page.
export function proxy(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const parts = [params.get("category"), params.get("type")];
  if (!parts[0] || !parts.every((part) => !part || /^[a-z]+$/.test(part))) return;
  const url = request.nextUrl.clone();
  url.pathname = ["/shop", ...parts.filter(Boolean)].join("/");
  url.searchParams.delete("category");
  url.searchParams.delete("type");
  return NextResponse.redirect(url, 308);
}

export const config = { matcher: "/shop" };
