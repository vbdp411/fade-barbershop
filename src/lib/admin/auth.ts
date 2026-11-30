import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single-owner admin auth: one shared password, one signed session cookie.
 *
 * - ADMIN_PASSWORD set   → real mode.
 * - ADMIN_PASSWORD unset → demo mode: the password is "demo" and the login page
 *   says so, so portfolio visitors can look around. Phone numbers get masked.
 *
 * The cookie is "<expiry>.<hmac>". The key comes from SESSION_SECRET, or is derived
 * from the password, so changing the password signs everyone out.
 */

const COOKIE = "fade_admin";
const MAX_AGE_S = 60 * 60 * 12; // 12 hours
export const DEMO_PASSWORD = "demo";

export const isDemoAdmin = () => !process.env.ADMIN_PASSWORD;

const password = () => process.env.ADMIN_PASSWORD || DEMO_PASSWORD;
const key = () => process.env.SESSION_SECRET || `fade-admin:${password()}`;
const sign = (payload: string) => createHmac("sha256", key()).update(payload).digest("base64url");
const sha = (s: string) => createHash("sha256").update(s).digest();

export function checkPassword(input: string): boolean {
  // Hash both sides so the comparison is constant-time regardless of length.
  return timingSafeEqual(sha(input), sha(password()));
}

function verify(value: string | undefined, now = Date.now()): boolean {
  if (!value) return false;
  const [exp, mac] = value.split(".");
  if (!exp || !mac || !/^\d+$/.test(exp)) return false;
  const expected = Buffer.from(sign(exp));
  const given = Buffer.from(mac);
  return expected.length === given.length && timingSafeEqual(expected, given) && Number(exp) > now;
}

export async function startSession(): Promise<void> {
  const exp = String(Date.now() + MAX_AGE_S * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: MAX_AGE_S,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  return verify((await cookies()).get(COOKIE)?.value);
}

/** Call at the top of every admin page and every admin Server Action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
