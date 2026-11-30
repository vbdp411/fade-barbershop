import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { SHOP_TZ, shopTimeToUtc, type DateKey } from "./time";

/** $45 (whole dollars; the menu has no cents). */
export function formatPrice(usd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

/** 60 min · 1 hr 30 min style is harder to scan; we keep "90 min". */
export function formatDuration(min: number): string {
  return `${min} min`;
}

/** 2:15 PM, always in shop time. */
export function formatTime(ms: number): string {
  return format(new TZDate(ms, SHOP_TZ), "h:mm a");
}

/** 10 AM / 2:30 PM: drops ":00" for schedules and opening hours. */
export function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Mon, Dec 1 */
export function formatDateKey(key: DateKey): string {
  return format(new TZDate(shopTimeToUtc(key, 12 * 60), SHOP_TZ), "EEE, MMM d");
}

/** Monday, December 1 */
export function formatDateKeyLong(key: DateKey): string {
  return format(new TZDate(shopTimeToUtc(key, 12 * 60), SHOP_TZ), "EEEE, MMMM d");
}

/** Mon, Dec 1 for an instant, in shop time. */
export function formatDate(ms: number): string {
  return format(new TZDate(ms, SHOP_TZ), "EEE, MMM d");
}

/* ---------- US phone numbers ---------- */

/** Accepts "(555) 123-4567", "555.123.4567", "+1 555 123 4567" → "5551234567". */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return digits.length === 10 ? digits : null;
}

/** Progressive formatting while typing: "555" → "(555", "555123" → "(555) 123". */
export function formatPhoneInput(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("1")) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length < 4) return `(${digits}`;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function formatPhone(digits: string): string {
  return formatPhoneInput(digits);
}
