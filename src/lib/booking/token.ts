import { createHash, randomBytes } from "node:crypto";

/**
 * Cancel links work without an account: the URL carries a random token, the
 * database only stores its SHA-256. A leaked database can't be used to cancel.
 */
export function newCancelToken(): { token: string; hash: string } {
  const token = randomBytes(24).toString("base64url");
  return { token, hash: hashToken(token) };
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const isPlausibleToken = (value: string) => /^[A-Za-z0-9_-]{32}$/.test(value);
