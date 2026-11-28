import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const COOKIE = "fh_admin";
const SESSION_SECONDS = 60 * 60 * 12;

export function isAdminConfigured() {
  return (process.env.ADMIN_PASSWORD?.length ?? 0) >= 10 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;
}

// The password is part of the key, so changing it signs everyone out.
function sign(value: string) {
  return createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(value).digest("hex");
}

function matches(a: string, b: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function checkPassword(password: string) {
  return isAdminConfigured() && matches(password, process.env.ADMIN_PASSWORD!);
}

export async function startSession() {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // "lax" keeps the admin signed in when opening an order link from WhatsApp.
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isSignedIn() {
  // Always checked at request time: the result depends on the cookie and the clock.
  await connection();
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const [expires, signature] = value.split(".");
  return isAdminConfigured() && Boolean(signature) && matches(signature, sign(expires)) && Number(expires) > Date.now();
}

// Call at the top of every admin page and action.
export async function requireAdmin(returnTo?: string) {
  if (!(await isSignedIn())) {
    redirect(returnTo ? `/admin/login?next=${encodeURIComponent(returnTo)}` : "/admin/login");
  }
}
