/**
 * Slot engine: pure functions, no I/O.
 *
 * Input: barber schedules, busy intervals (bookings + time off), "now".
 * Output: bookable start times. The same code runs when we render the
 * calendar AND when the server re-validates a booking inside a transaction,
 * so the UI and the database can never disagree about what "free" means.
 *
 * Intervals are half-open [start, end) in UTC ms: a 2:00 PM booking that ends
 * at 3:00 PM does not block a 3:00 PM start.
 */
import {
  addDays,
  diffDays,
  shopDateKey,
  shopTimeToUtc,
  weekdayOf,
  type DateKey,
  type Weekday,
} from "../time";

export interface Rules {
  /** Shop opens, minutes after midnight (10:00 AM). */
  openMin: number;
  /** Shop closes; a service must END by this time (9:00 PM). */
  closeMin: number;
  /** Slot grid, minutes. */
  stepMin: number;
  /** Earliest bookable start is now + lead. */
  leadMin: number;
  /** Last bookable shop-time day is today + horizonDays. */
  horizonDays: number;
}

export const DEFAULT_RULES: Rules = {
  openMin: 10 * 60,
  closeMin: 21 * 60,
  stepMin: 15,
  leadMin: 120,
  horizonDays: 30,
};

export interface Shift {
  startMin: number;
  endMin: number;
}

/** One shift per weekday; a missing weekday is a day off. */
export type WeeklyHours = Partial<Record<Weekday, Shift>>;

export interface RecurringBreak {
  /** Omit for "every working day". */
  weekdays?: Weekday[];
  startMin: number;
  endMin: number;
}

export interface BarberSchedule {
  id: string;
  serviceIds: string[];
  hours: WeeklyHours;
  breaks: RecurringBreak[];
}

export interface BusyInterval {
  barberId: string;
  start: number;
  end: number;
}

export interface Slot {
  /** UTC epoch ms. */
  start: number;
  /** Barbers who can take this start time (one, or several for "Any available"). */
  barberIds: string[];
}

export interface DayQuery {
  date: DateKey;
  durationMin: number;
  /** Barbers to consider, already filtered to those who do the service. */
  barbers: BarberSchedule[];
  busy: BusyInterval[];
  now: number;
  rules?: Rules;
}

export const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }) =>
  a.start < b.end && b.start < a.end;

/** Is this shop-time day inside [today, today + horizon]? */
export function isDateInWindow(date: DateKey, now: number, rules: Rules = DEFAULT_RULES): boolean {
  const offset = diffDays(date, shopDateKey(now));
  return offset >= 0 && offset <= rules.horizonDays;
}

/** Bookable start times for one barber on one day. */
export function barberSlotsForDay(
  barber: BarberSchedule,
  q: Omit<DayQuery, "barbers">,
): number[] {
  const rules = q.rules ?? DEFAULT_RULES;
  if (!isDateInWindow(q.date, q.now, rules)) return [];

  const weekday = weekdayOf(q.date);
  const shift = barber.hours[weekday];
  if (!shift) return [];

  // The barber's shift, clipped to shop hours.
  const from = Math.max(rules.openMin, shift.startMin);
  const to = Math.min(rules.closeMin, shift.endMin);

  const blocked: { start: number; end: number }[] = [];
  for (const b of barber.breaks) {
    if (b.weekdays && !b.weekdays.includes(weekday)) continue;
    blocked.push({ start: shopTimeToUtc(q.date, b.startMin), end: shopTimeToUtc(q.date, b.endMin) });
  }
  for (const b of q.busy) {
    if (b.barberId === barber.id) blocked.push(b);
  }

  const earliest = q.now + rules.leadMin * 60_000;
  const firstOnGrid = Math.ceil(from / rules.stepMin) * rules.stepMin;
  const result: number[] = [];

  for (let m = firstOnGrid; m + q.durationMin <= to; m += rules.stepMin) {
    const start = shopTimeToUtc(q.date, m);
    if (start < earliest) continue;
    const candidate = { start, end: shopTimeToUtc(q.date, m + q.durationMin) };
    if (blocked.some((b) => overlaps(candidate, b))) continue;
    result.push(start);
  }
  return result;
}

/** Slots for a day across the given barbers, merged ("Any available" = several barbers). */
export function slotsForDay(q: DayQuery): Slot[] {
  const byStart = new Map<number, string[]>();
  for (const barber of q.barbers) {
    for (const start of barberSlotsForDay(barber, q)) {
      const list = byStart.get(start);
      if (list) list.push(barber.id);
      else byStart.set(start, [barber.id]);
    }
  }
  return [...byStart.entries()]
    .sort(([a], [b]) => a - b)
    .map(([start, barberIds]) => ({ start, barberIds }));
}

export interface DayAvailability {
  date: DateKey;
  available: boolean;
}

/** Every day from today to today + horizon, flagged bookable or not (for the calendar). */
export function availableDays(q: Omit<DayQuery, "date">): DayAvailability[] {
  const rules = q.rules ?? DEFAULT_RULES;
  const today = shopDateKey(q.now);
  const days: DayAvailability[] = [];
  for (let i = 0; i <= rules.horizonDays; i++) {
    const date = addDays(today, i);
    days.push({ date, available: slotsForDay({ ...q, date }).length > 0 });
  }
  return days;
}

/** Can this exact start be booked with this barber? Used for server re-validation. */
export function isSlotBookable(
  barber: BarberSchedule,
  start: number,
  q: Omit<DayQuery, "barbers" | "date">,
): boolean {
  const date = shopDateKey(start);
  return barberSlotsForDay(barber, { ...q, date }).includes(start);
}

/**
 * "Any available": pick who gets the booking. The least-booked barber that day
 * goes first, so work spreads evenly; ties keep the catalog order.
 */
export function rankBarbersForSlot(
  barberIds: string[],
  date: DateKey,
  busy: BusyInterval[],
  catalogOrder: string[],
): string[] {
  const day = { start: shopTimeToUtc(date, 0), end: shopTimeToUtc(addDays(date, 1), 0) };
  const load = new Map<string, number>(barberIds.map((id) => [id, 0]));
  for (const b of busy) {
    if (load.has(b.barberId) && overlaps(b, day)) {
      load.set(b.barberId, load.get(b.barberId)! + (b.end - b.start));
    }
  }
  return [...barberIds].sort(
    (a, b) => load.get(a)! - load.get(b)! || catalogOrder.indexOf(a) - catalogOrder.indexOf(b),
  );
}

/** The n slots closest to a target time (used after "someone just took that slot"). */
export function nearestSlots(slots: Slot[], target: number, n = 3): Slot[] {
  return [...slots]
    .sort((a, b) => Math.abs(a.start - target) - Math.abs(b.start - target) || a.start - b.start)
    .slice(0, n)
    .sort((a, b) => a.start - b.start);
}
