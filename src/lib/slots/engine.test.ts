import { afterEach, describe, expect, it } from "vitest";
import { formatDateKey, formatTime } from "../format";
import { shopDateKey, shopTimeToUtc, type DateKey } from "../time";
import {
  availableDays,
  barberSlotsForDay,
  isSlotBookable,
  nearestSlots,
  rankBarbersForSlot,
  slotsForDay,
  type BarberSchedule,
  type BusyInterval,
} from "./engine";

// Mon, Nov 30 2026, 8:00 AM New York time.
const TODAY: DateKey = "2026-11-30";
const TOMORROW: DateKey = "2026-12-01"; // Tuesday
const NOW = shopTimeToUtc(TODAY, 8 * 60);

const at = (date: DateKey, hh: number, mm = 0) => shopTimeToUtc(date, hh * 60 + mm);
const labels = (starts: number[]) => starts.map(formatTime);

const allWeek = { startMin: 600, endMin: 1260 };
const ALEX: BarberSchedule = {
  id: "alex",
  serviceIds: ["cut"],
  hours: { 0: allWeek, 1: allWeek, 2: allWeek, 3: allWeek, 4: allWeek, 5: allWeek, 6: allWeek },
  breaks: [],
};

const slotsFor = (barber: BarberSchedule, date: DateKey, durationMin: number, busy: BusyInterval[] = [], now = NOW) =>
  barberSlotsForDay(barber, { date, durationMin, busy, now });

describe("shop clock (America/New_York)", () => {
  it("converts shop time to UTC across the DST switch", () => {
    // Sat Mar 13 2027 is EST (UTC-5); Sun Mar 14 2027 is EDT (UTC-4).
    expect(new Date(shopTimeToUtc("2027-03-13", 600)).toISOString()).toBe("2027-03-13T15:00:00.000Z");
    expect(new Date(shopTimeToUtc("2027-03-14", 600)).toISOString()).toBe("2027-03-14T14:00:00.000Z");
  });

  it("formats in US style", () => {
    expect(formatTime(at(TOMORROW, 14, 15))).toBe("2:15 PM");
    expect(formatDateKey(TOMORROW)).toBe("Tue, Dec 1");
  });
});

describe("a single barber's day", () => {
  it("offers 15-minute steps from 10:00 AM until the service fits before closing", () => {
    const slots = slotsFor(ALEX, TOMORROW, 60);
    expect(formatTime(slots[0])).toBe("10:00 AM");
    expect(formatTime(slots.at(-1)!)).toBe("8:00 PM"); // 8:00 + 60 min = 9:00 PM close
    expect(slots).toHaveLength(41);
  });

  it("drops starts where the service would run past 9:00 PM", () => {
    const slots = labels(slotsFor(ALEX, TOMORROW, 90));
    expect(slots.at(-1)).toBe("7:30 PM");
    expect(slots).not.toContain("7:45 PM");
  });

  it("clips to the barber's own shift", () => {
    const early: BarberSchedule = { ...ALEX, hours: { 2: { startMin: 720, endMin: 1020 } } }; // 12–5 PM
    const slots = labels(slotsFor(early, TOMORROW, 30));
    expect(slots[0]).toBe("12:00 PM");
    expect(slots.at(-1)).toBe("4:30 PM");
  });

  it("snaps an off-grid shift start to the 15-minute grid", () => {
    const odd: BarberSchedule = { ...ALEX, hours: { 2: { startMin: 610, endMin: 720 } } }; // 10:10
    expect(formatTime(slotsFor(odd, TOMORROW, 30)[0])).toBe("10:15 AM");
  });
});

describe("overlaps", () => {
  const booking: BusyInterval = { barberId: "alex", start: at(TOMORROW, 14), end: at(TOMORROW, 15) };

  it("blocks every start that would overlap an existing booking", () => {
    const slots = labels(slotsFor(ALEX, TOMORROW, 60, [booking]));
    for (const t of ["1:15 PM", "1:30 PM", "1:45 PM", "2:00 PM", "2:30 PM", "2:45 PM"]) {
      expect(slots).not.toContain(t);
    }
  });

  it("treats intervals as half-open: back-to-back is fine", () => {
    const slots = labels(slotsFor(ALEX, TOMORROW, 60, [booking]));
    expect(slots).toContain("1:00 PM"); // ends exactly at 2:00
    expect(slots).toContain("3:00 PM"); // starts exactly at 3:00
  });

  it("ignores other barbers' bookings", () => {
    const other = { ...booking, barberId: "someone-else" };
    expect(labels(slotsFor(ALEX, TOMORROW, 60, [other]))).toContain("2:00 PM");
  });
});

describe("breaks and days off", () => {
  it("respects a daily break", () => {
    const withLunch: BarberSchedule = { ...ALEX, breaks: [{ startMin: 840, endMin: 870 }] }; // 2:00–2:30
    const slots = labels(slotsFor(withLunch, TOMORROW, 30));
    expect(slots).toContain("1:30 PM");
    expect(slots).not.toContain("1:45 PM");
    expect(slots).not.toContain("2:15 PM");
    expect(slots).toContain("2:30 PM");
  });

  it("applies weekday-specific breaks only on those weekdays", () => {
    const tueOnly: BarberSchedule = { ...ALEX, breaks: [{ weekdays: [2], startMin: 840, endMin: 870 }] };
    expect(labels(slotsFor(tueOnly, TOMORROW, 30))).not.toContain("2:00 PM"); // Tuesday
    expect(labels(slotsFor(tueOnly, "2026-12-02", 30))).toContain("2:00 PM"); // Wednesday
  });

  it("returns nothing on a weekday the barber doesn't work", () => {
    const noTuesdays: BarberSchedule = { ...ALEX, hours: { ...ALEX.hours, 2: undefined } };
    expect(slotsFor(noTuesdays, TOMORROW, 30)).toEqual([]);
  });

  it("returns nothing on a day blocked as time off", () => {
    const dayOff: BusyInterval = { barberId: "alex", start: at(TOMORROW, 0), end: shopTimeToUtc("2026-12-02", 0) };
    expect(slotsFor(ALEX, TOMORROW, 30, [dayOff])).toEqual([]);
  });
});

describe("booking window", () => {
  it("never offers the past and keeps a 2-hour lead", () => {
    const now = at(TODAY, 11, 5);
    const slots = labels(slotsFor(ALEX, TODAY, 30, [], now));
    expect(slots[0]).toBe("1:15 PM"); // 11:05 + 2h = 1:05 → next step
  });

  it("returns nothing for yesterday", () => {
    expect(slotsFor(ALEX, "2026-11-29", 30)).toEqual([]);
  });

  it("allows today + 30 days but not + 31", () => {
    expect(slotsFor(ALEX, "2026-12-30", 30).length).toBeGreaterThan(0);
    expect(slotsFor(ALEX, "2026-12-31", 30)).toEqual([]);
  });

  it("marks days with no openings as unavailable in the calendar", () => {
    const tuesdaysOnly: BarberSchedule = { ...ALEX, hours: { 2: allWeek } };
    const days = availableDays({ durationMin: 60, barbers: [tuesdaysOnly], busy: [], now: NOW });
    expect(days).toHaveLength(31);
    expect(days.find((d) => d.date === TOMORROW)?.available).toBe(true);
    expect(days.find((d) => d.date === "2026-12-02")?.available).toBe(false);
  });

  it("revalidates an exact start on the server", () => {
    const q = { durationMin: 60, busy: [], now: NOW };
    expect(isSlotBookable(ALEX, at(TOMORROW, 14), q)).toBe(true);
    expect(isSlotBookable(ALEX, at(TOMORROW, 14, 5), q)).toBe(false); // off-grid
    expect(isSlotBookable(ALEX, at(TOMORROW, 20, 30), q)).toBe(false); // runs past close
  });
});

describe('"Any available"', () => {
  const BLAKE: BarberSchedule = { ...ALEX, id: "blake" };
  const busy: BusyInterval[] = [
    { barberId: "alex", start: at(TOMORROW, 10), end: at(TOMORROW, 12) },
    { barberId: "blake", start: at(TOMORROW, 11), end: at(TOMORROW, 13) },
  ];

  it("merges both barbers' slots and lists who is free", () => {
    const slots = slotsForDay({ date: TOMORROW, durationMin: 60, barbers: [ALEX, BLAKE], busy, now: NOW });
    const byLabel = Object.fromEntries(slots.map((s) => [formatTime(s.start), s.barberIds]));
    expect(byLabel["10:00 AM"]).toEqual(["blake"]); // Alex is busy
    expect(byLabel["12:00 PM"]).toEqual(["alex"]); // Blake is busy
    expect(byLabel["11:00 AM"]).toBeUndefined(); // both busy
    expect(byLabel["1:00 PM"]).toEqual(["alex", "blake"]);
  });

  it("is only empty when every barber is booked", () => {
    const allBusy = [ALEX, BLAKE].map((b) => ({ barberId: b.id, start: at(TOMORROW, 0), end: at(TOMORROW, 23) }));
    expect(slotsForDay({ date: TOMORROW, durationMin: 30, barbers: [ALEX, BLAKE], busy: allBusy, now: NOW })).toEqual([]);
  });

  it("assigns the least-booked barber first, then catalog order", () => {
    expect(rankBarbersForSlot(["alex", "blake"], TOMORROW, busy, ["alex", "blake"])).toEqual(["alex", "blake"]);
    const heavier = [...busy, { barberId: "alex", start: at(TOMORROW, 15), end: at(TOMORROW, 16) }];
    expect(rankBarbersForSlot(["alex", "blake"], TOMORROW, heavier, ["alex", "blake"])).toEqual(["blake", "alex"]);
  });
});

describe("nearest alternatives", () => {
  it("returns the closest openings, in time order", () => {
    const slots = [10, 12, 15, 16, 18].map((hh) => ({ start: at(TOMORROW, hh), barberIds: ["alex"] }));
    const picked = nearestSlots(slots, at(TOMORROW, 14), 3).map((s) => formatTime(s.start));
    expect(picked).toEqual(["12:00 PM", "3:00 PM", "4:00 PM"]);
  });
});

describe("visitor timezone doesn't matter", () => {
  const original = process.env.TZ;
  afterEach(() => {
    process.env.TZ = original;
  });

  it.each(["Asia/Tokyo", "America/Los_Angeles", "Europe/Moscow", "UTC"])(
    "computes identical New York slots when the runtime is in %s",
    (tz) => {
      process.env.TZ = tz;
      const slots = slotsFor(ALEX, TOMORROW, 60);
      expect(formatTime(slots[0])).toBe("10:00 AM");
      expect(new Date(slots[0]).toISOString()).toBe("2026-12-01T15:00:00.000Z");
      expect(shopDateKey(slots[0])).toBe(TOMORROW);
    },
  );

  it("uses the New York date even when it's already tomorrow elsewhere", () => {
    process.env.TZ = "Asia/Tokyo";
    const lateNight = at(TODAY, 23); // Mon 11 PM in NY = Tue afternoon in Tokyo
    expect(shopDateKey(lateNight)).toBe(TODAY);
    expect(slotsFor(ALEX, TODAY, 30, [], lateNight)).toEqual([]); // shop is closed, not "Tue"
  });
});
