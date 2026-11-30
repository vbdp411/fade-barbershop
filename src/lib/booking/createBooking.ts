import { z } from "zod";
import { getRepository } from "@/lib/data";
import type { BookingRecord } from "@/lib/data/types";
import { normalizePhone } from "@/lib/format";
import { notifyBookingSafely } from "@/lib/notify";
import {
  isSlotBookable,
  nearestSlots,
  rankBarbersForSlot,
  slotsForDay,
  type Slot,
} from "@/lib/slots/engine";
import { addDays, shopDateKey } from "@/lib/time";
import { ANY_BARBER, AvailabilityError, loadBusy, resolveContext } from "./availability";
import { newCancelToken } from "./token";

export const bookingInput = z.object({
  serviceId: z.string().min(1),
  barberId: z.string().min(1),
  start: z.iso.datetime(),
  name: z.string().trim().min(1, "Tell us your name.").max(60, "That name is a little long. 60 characters max."),
  phone: z.string().refine((v) => normalizePhone(v) !== null, "Enter a 10-digit US phone number."),
});

export type BookingInput = z.infer<typeof bookingInput>;

export type CreateBookingResult =
  | { ok: true; token: string; booking: BookingRecord }
  | { ok: false; error: "slot_taken"; alternatives: Slot[] }
  | { ok: false; error: "invalid_slot" }
  | { ok: false; error: AvailabilityError["code"] };

/**
 * Create a booking with double-booking protection:
 *
 * 1. Re-check the slot against the rules (window, lead time, shift, breaks).
 * 2. For each candidate barber (just one, or ranked for "Any available"),
 *    the repository locks that barber, re-checks overlaps inside the
 *    transaction, and inserts. Postgres also enforces an exclusion constraint.
 * 3. If everyone lost the race, offer the nearest open slots instead.
 */
export async function createBooking(input: BookingInput, now = Date.now()): Promise<CreateBookingResult> {
  let ctx;
  try {
    ctx = await resolveContext(input.serviceId, input.barberId);
  } catch (err) {
    if (err instanceof AvailabilityError) return { ok: false, error: err.code };
    throw err;
  }

  const start = Date.parse(input.start);
  const date = shopDateKey(start);
  const durationMs = ctx.service.durationMin * 60_000;
  const busy = await loadBusy(ctx.barbers, date, date);
  const q = { durationMin: ctx.service.durationMin, busy, now };

  // Barbers who could take this slot according to the rules (ignoring races).
  const eligible = ctx.barbers.filter((b) => isSlotBookable(b, start, { ...q, busy: [] }));
  if (eligible.length === 0) return { ok: false, error: "invalid_slot" };

  const ordered =
    input.barberId === ANY_BARBER
      ? rankBarbersForSlot(eligible.map((b) => b.id), date, busy, ctx.catalog.map((b) => b.id))
      : eligible.map((b) => b.id);

  const { token, hash } = newCancelToken();
  const repo = getRepository();

  for (const barberId of ordered) {
    const result = await repo.insertBookingIfFree({
      barberId,
      serviceId: ctx.service.id,
      start,
      end: start + durationMs,
      customerName: input.name.trim(),
      customerPhone: normalizePhone(input.phone)!,
      cancelTokenHash: hash,
    });
    if (result.ok) {
      notifyBookingSafely("created", result.booking);
      return { ok: true, token, booking: result.booking };
    }
  }

  // Lost the race: suggest the closest openings today, or the next days.
  const alternatives = await findAlternatives(ctx, date, start, now);
  return { ok: false, error: "slot_taken", alternatives };
}

async function findAlternatives(
  ctx: Awaited<ReturnType<typeof resolveContext>>,
  date: string,
  target: number,
  now: number,
): Promise<Slot[]> {
  const lastDay = addDays(date, 3);
  const busy = await loadBusy(ctx.barbers, date, lastDay);
  const pool: Slot[] = [];
  for (let d = date; d <= lastDay && pool.length < 3; d = addDays(d, 1)) {
    pool.push(...slotsForDay({ date: d, durationMin: ctx.service.durationMin, barbers: ctx.barbers, busy, now }));
  }
  return nearestSlots(pool, target, 3);
}
