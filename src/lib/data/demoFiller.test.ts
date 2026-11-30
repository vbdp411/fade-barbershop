import { describe, expect, it } from "vitest";
import { addDays, shopDateKey, shopDayRange } from "@/lib/time";
import { demoBusy, withDemoFiller } from "./demoFiller";
import { memoryRepository } from "./memory";

const week = () => {
  const today = shopDateKey(Date.now());
  return { from: shopDayRange(addDays(today, 1)).start, to: shopDayRange(addDays(today, 7)).end };
};

describe("demo filler", () => {
  it("is deterministic and actually fills the calendar", () => {
    const { from, to } = week();
    const a = demoBusy(["marco", "dee", "sam"], from, to);
    const b = demoBusy(["marco", "dee", "sam"], from, to);
    expect(a.length).toBeGreaterThan(0);
    expect(b).toEqual(a);
  });

  it("never overlaps within a barber", () => {
    const { from, to } = week();
    for (const id of ["marco", "dee", "sam"]) {
      const busy = demoBusy([id], from, to).sort((x, y) => x.start - y.start);
      for (let i = 1; i < busy.length; i++) expect(busy[i].start).toBeGreaterThanOrEqual(busy[i - 1].end);
    }
  });

  it("blocks inserts on top of a filler slot", async () => {
    const { from, to } = week();
    const [taken] = demoBusy(["marco"], from, to);
    const repo = withDemoFiller(memoryRepository);
    const result = await repo.insertBookingIfFree({
      barberId: "marco",
      serviceId: "haircut",
      start: taken.start,
      end: taken.end,
      customerName: "Test",
      customerPhone: "5551234567",
      cancelTokenHash: "filler-test",
    });
    expect(result).toEqual({ ok: false, reason: "conflict" });
  });
});
