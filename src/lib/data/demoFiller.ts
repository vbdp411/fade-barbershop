import { BARBERS } from "@/content/barbers";
import { SERVICES } from "@/content/services";
import { barberSlotsForDay, overlaps, type BusyInterval } from "@/lib/slots/engine";
import { addDays, shopDateKey, shopTimeToUtc, type DateKey } from "@/lib/time";
import type { Repository } from "./types";

/**
 * "Already booked" filler so a portfolio demo never shows an empty calendar.
 *
 * Nothing is stored: each barber-day is derived from a seeded RNG, so the same day
 * always looks the same on every server instance, and it never goes stale in the
 * database. Real bookings are checked against it, so they never overlap.
 * Turn it off with DEMO_FILLER=off.
 */

/** Deterministic pseudo-random numbers so a given day always looks the same. */
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const cache = new Map<string, BusyInterval[]>();

function fillerForDay(barberId: string, date: DateKey): BusyInterval[] {
  const key = `${barberId}:${date}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const out: BusyInterval[] = [];
  const barber = BARBERS.find((b) => b.id === barberId);
  if (barber) {
    const rand = rng(key);
    const target = Math.round(3 * rand() + 1);
    // "now" = midnight of that day, so the result doesn't depend on when it's asked.
    const now = shopTimeToUtc(date, 0);
    for (let n = 0; n < target; n++) {
      const serviceId = barber.serviceIds[Math.floor(rand() * barber.serviceIds.length)];
      const service = SERVICES.find((s) => s.id === serviceId)!;
      const free = barberSlotsForDay(barber, { date, durationMin: service.durationMin, busy: out, now });
      if (free.length === 0) break;
      const start = free[Math.floor(rand() * free.length)];
      out.push({ barberId, start, end: start + service.durationMin * 60_000 });
    }
  }
  if (cache.size > 5_000) cache.clear();
  cache.set(key, out);
  return out;
}

/** Filler intervals for these barbers overlapping [from, to). */
export function demoBusy(barberIds: string[], from: number, to: number): BusyInterval[] {
  const range = { start: from, end: to };
  const first = shopDateKey(from);
  const last = shopDateKey(to - 1);
  const out: BusyInterval[] = [];
  // Cap the walk so a silly range can't spin forever.
  for (let d = first, i = 0; d <= last && i < 62; d = addDays(d, 1), i++) {
    for (const id of barberIds) {
      for (const b of fillerForDay(id, d)) if (overlaps(b, range)) out.push(b);
    }
  }
  return out;
}

/** Wrap a repository so filler counts as busy for reads and for the insert check. */
export function withDemoFiller(repo: Repository): Repository {
  return {
    ...repo,
    async listBusy(barberIds, from, to) {
      const real = await repo.listBusy(barberIds, from, to);
      return [...real, ...demoBusy(barberIds, from, to)];
    },
    async insertBookingIfFree(draft) {
      // Filler is immutable, so checking it outside the repo's lock is safe.
      if (demoBusy([draft.barberId], draft.start, draft.end).length > 0) {
        return { ok: false, reason: "conflict" };
      }
      return repo.insertBookingIfFree(draft);
    },
  };
}
