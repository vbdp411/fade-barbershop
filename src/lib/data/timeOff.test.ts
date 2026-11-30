import { describe, expect, it } from "vitest";
import { getSlots } from "@/lib/booking/availability";
import { createBooking } from "@/lib/booking/createBooking";
import { addDays, shopDateKey, shopDayRange, shopTimeToUtc } from "@/lib/time";
import { getRepository } from ".";

/** A day ~3 weeks out where Marco works and has slots. */
async function marcoDay() {
  const today = shopDateKey(Date.now());
  for (let i = 18; i < 30; i++) {
    const date = addDays(today, i);
    const slots = await getSlots("haircut", "marco", date, Date.now());
    if (slots.length > 2) return { date, slots };
  }
  throw new Error("no day found");
}

describe("time off", () => {
  it("refuses to cover a confirmed booking and returns it", async () => {
    const { date, slots } = await marcoDay();
    const booked = await createBooking({
      serviceId: "haircut",
      barberId: "marco",
      start: new Date(slots[0].start).toISOString(),
      name: "Riley",
      phone: "(555) 222-3333",
    });
    expect(booked.ok).toBe(true);

    const day = shopDayRange(date);
    const result = await getRepository().addTimeOff({ barberId: "marco", ...day, kind: "day_off", note: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.bookings.map((b) => b.customerName)).toContain("Riley");
  });

  it("removes the blocked hours from online booking, and gives them back when deleted", async () => {
    const { date, slots } = await marcoDay();
    const target = slots[slots.length - 1].start;
    const block = { start: target, end: target + 60 * 60_000 };
    const repo = getRepository();

    const added = await repo.addTimeOff({ barberId: "marco", ...block, kind: "break", note: "Dentist" });
    expect(added.ok).toBe(true);
    const during = await getSlots("haircut", "marco", date, Date.now());
    expect(during.some((s) => s.start === target)).toBe(false);

    const listed = await repo.listTimeOff(shopTimeToUtc(date, 0), shopDayRange(date).end);
    expect(listed.map((t) => t.note)).toContain("Dentist");

    if (added.ok) expect(await repo.deleteTimeOff(added.timeOff.id)).toBe(true);
    const after = await getSlots("haircut", "marco", date, Date.now());
    expect(after.some((s) => s.start === target)).toBe(true);
  });
});
