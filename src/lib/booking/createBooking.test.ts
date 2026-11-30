import { describe, expect, it } from "vitest";
import { getRepository } from "@/lib/data";
import { addDays, shopDateKey } from "@/lib/time";
import { getSlots } from "./availability";
import { createBooking } from "./createBooking";
import { cancelByToken, getBookingByToken } from "./manage";

const guest = { name: "Jordan", phone: "(555) 123-4567" };

/** First day in the next two weeks where the query returns slots. */
async function firstSlot(serviceId: string, barberId: string, needBarbers = 1) {
  const today = shopDateKey(Date.now());
  for (let i = 1; i < 14; i++) {
    const date = addDays(today, i);
    const slots = await getSlots(serviceId, barberId, date, Date.now());
    const slot = slots.find((s) => s.barberIds.length >= needBarbers);
    if (slot) return slot;
  }
  throw new Error("no slots in test window");
}

describe("double-booking protection", () => {
  it("lets exactly one of two simultaneous requests win, and offers alternatives to the other", async () => {
    const slot = await firstSlot("haircut", "marco");
    const input = { serviceId: "haircut", barberId: "marco", start: new Date(slot.start).toISOString(), ...guest };

    const [a, b] = await Promise.all([createBooking(input), createBooking(input)]);
    const results = [a, b];

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    const loser = results.find((r) => !r.ok)!;
    expect(loser).toMatchObject({ ok: false, error: "slot_taken" });
    if (!loser.ok && loser.error === "slot_taken") {
      expect(loser.alternatives.length).toBeGreaterThan(0);
      expect(loser.alternatives.every((s) => s.start !== slot.start)).toBe(true);
    }
  });

  it('"Any available" spreads simultaneous requests across free barbers', async () => {
    const slot = await firstSlot("haircut", "any", 2);
    const input = { serviceId: "haircut", barberId: "any", start: new Date(slot.start).toISOString(), ...guest };

    const [a, b] = await Promise.all([createBooking(input), createBooking(input)]);
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) expect(a.booking.barberId).not.toBe(b.booking.barberId);
  });

  it("rejects starts that break the rules (off-grid, wrong barber)", async () => {
    const slot = await firstSlot("haircut", "marco");
    const offGrid = new Date(slot.start + 5 * 60_000).toISOString();
    expect(await createBooking({ serviceId: "haircut", barberId: "marco", start: offGrid, ...guest })).toMatchObject({
      ok: false,
      error: "invalid_slot",
    });
    expect(
      await createBooking({ serviceId: "hot-towel-shave", barberId: "marco", start: offGrid, ...guest }),
    ).toMatchObject({ ok: false, error: "barber_doesnt_do_service" });
  });
});

describe("cancel by token", () => {
  it("cancels and frees the slot again", async () => {
    const slot = await firstSlot("beard-trim", "sam");
    const start = new Date(slot.start).toISOString();
    const created = await createBooking({ serviceId: "beard-trim", barberId: "sam", start, ...guest });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const date = shopDateKey(slot.start);
    const taken = await getSlots("beard-trim", "sam", date, Date.now());
    expect(taken.some((s) => s.start === slot.start)).toBe(false);

    expect(await cancelByToken(created.token)).toEqual({ ok: true });
    expect((await getBookingByToken(created.token))?.booking.status).toBe("cancelled");

    const freed = await getSlots("beard-trim", "sam", date, Date.now());
    expect(freed.some((s) => s.start === slot.start)).toBe(true);
  });

  it("stores only a hash of the token", async () => {
    const slot = await firstSlot("beard-trim", "dee");
    const created = await createBooking({
      serviceId: "beard-trim",
      barberId: "dee",
      start: new Date(slot.start).toISOString(),
      ...guest,
    });
    if (!created.ok) throw new Error("expected booking");
    expect(await getRepository().findBookingByTokenHash(created.token)).toBeNull();
  });
});
