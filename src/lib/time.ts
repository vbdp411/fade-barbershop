import { TZDate } from "@date-fns/tz";

/**
 * Everything about the shop's clock lives here.
 *
 * The shop runs on New York time no matter where the visitor is. We never use
 * the runtime's local timezone (server or browser): a calendar day is a
 * DateKey ("2026-12-01") in shop time, and instants are UTC epoch ms.
 */
export const SHOP_TZ = "America/New_York";

/** Calendar date in shop time, "YYYY-MM-DD". */
export type DateKey = string;

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad = (n: number) => String(n).padStart(2, "0");

export function isDateKey(value: unknown): value is DateKey {
  if (typeof value !== "string") return false;
  const m = DATE_KEY_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const probe = new Date(Date.UTC(y, mo - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === mo - 1 && probe.getUTCDate() === d;
}

function parse(key: DateKey) {
  const m = DATE_KEY_RE.exec(key);
  if (!m) throw new Error(`Invalid date key: ${key}`);
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

/** Pure calendar math in UTC: no DST or local-timezone surprises. */
export function addDays(key: DateKey, days: number): DateKey {
  const { y, m, d } = parse(key);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function diffDays(a: DateKey, b: DateKey): number {
  const pa = parse(a);
  const pb = parse(b);
  return Math.round((Date.UTC(pa.y, pa.m - 1, pa.d) - Date.UTC(pb.y, pb.m - 1, pb.d)) / 86_400_000);
}

export function weekdayOf(key: DateKey): Weekday {
  const { y, m, d } = parse(key);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as Weekday;
}

/** The shop-time calendar day an instant falls on. */
export function shopDateKey(ms: number): DateKey {
  const t = new TZDate(ms, SHOP_TZ);
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
}

/** Minutes since shop-time midnight for an instant. */
export function shopMinutes(ms: number): number {
  const t = new TZDate(ms, SHOP_TZ);
  return t.getHours() * 60 + t.getMinutes();
}

/** "10:15 AM on 2026-12-01 in New York" → UTC epoch ms (DST-aware). */
export function shopTimeToUtc(key: DateKey, minutes: number): number {
  const { y, m, d } = parse(key);
  return new TZDate(y, m - 1, d, Math.floor(minutes / 60), minutes % 60, SHOP_TZ).getTime();
}

/** [start, end) of a whole shop-time day in UTC ms. */
export function shopDayRange(key: DateKey): { start: number; end: number } {
  return { start: shopTimeToUtc(key, 0), end: shopTimeToUtc(addDays(key, 1), 0) };
}
