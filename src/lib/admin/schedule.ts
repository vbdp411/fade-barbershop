import "server-only";
import { BARBERS, getBarber } from "@/content/barbers";
import { getService } from "@/content/services";
import { demoFillerEnabled, getRepository } from "@/lib/data";
import { demoBusy } from "@/lib/data/demoFiller";
import type { BookingRecord, TimeOffKind } from "@/lib/data/types";
import { formatPhone } from "@/lib/format";
import { overlaps } from "@/lib/slots/engine";
import { addDays, isDateKey, shopDateKey, shopDayRange, shopMinutes, weekdayOf, type DateKey } from "@/lib/time";
import { isDemoAdmin } from "./auth";

/**
 * Read models for the admin screens. Times are converted to "minutes since shop
 * midnight" here, so the UI just positions blocks and never touches timezones.
 */

export interface AdminBooking {
  id: string;
  barberId: string;
  barberName: string;
  serviceName: string;
  priceUsd: number;
  start: number;
  end: number;
  customerName: string;
  /** Formatted; masked in demo mode so visitors don't see each other's numbers. */
  phone: string;
  phoneHref: string | null;
  status: BookingRecord["status"];
  createdAt: number;
}

export type ScheduleBlock =
  | { kind: "booking"; startMin: number; endMin: number; booking: AdminBooking }
  | { kind: "demo"; startMin: number; endMin: number }
  | { kind: "time_off"; startMin: number; endMin: number; id: string; timeOffKind: TimeOffKind; note: string }
  | { kind: "break"; startMin: number; endMin: number };

export interface BarberColumn {
  id: string;
  name: string;
  /** null = not working that day. */
  shift: { startMin: number; endMin: number } | null;
  blocks: ScheduleBlock[];
}

export interface DaySchedule {
  date: DateKey;
  today: DateKey;
  columns: BarberColumn[];
  /** Every real booking that day, cancelled ones included, by start time. */
  bookings: AdminBooking[];
  stats: {
    appointments: number;
    cancelled: number;
    revenueUsd: number;
    /** Share of working minutes that are booked (real + demo), 0–1. */
    utilization: number;
    nextUp: AdminBooking | null;
  };
  demoFiller: boolean;
}

export function toAdminBooking(b: BookingRecord): AdminBooking {
  const service = getService(b.serviceId);
  const demo = isDemoAdmin();
  return {
    id: b.id,
    barberId: b.barberId,
    barberName: getBarber(b.barberId)?.name ?? b.barberId,
    serviceName: service?.name ?? b.serviceId,
    priceUsd: service?.priceUsd ?? 0,
    start: b.start,
    end: b.end,
    customerName: b.customerName,
    phone: demo ? `(•••) •••-${b.customerPhone.slice(-4)}` : formatPhone(b.customerPhone),
    phoneHref: demo ? null : `tel:+1${b.customerPhone}`,
    status: b.status,
    createdAt: b.createdAt,
  };
}

/** Minutes since shop midnight on `date`, clamped to that day (time off can span days). */
function minutesOn(date: DateKey, ms: number): number {
  const day = shopDayRange(date);
  if (ms <= day.start) return 0;
  if (ms >= day.end) return 24 * 60;
  return shopMinutes(ms);
}

export async function getDaySchedule(date: DateKey, now = Date.now()): Promise<DaySchedule> {
  const repo = getRepository();
  const day = shopDayRange(date);
  const [records, timeOff] = await Promise.all([repo.listBookings(day.start, day.end), repo.listTimeOff(day.start, day.end)]);
  const bookings = records.map(toAdminBooking);
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const weekday = weekdayOf(date);
  const filler = demoFillerEnabled()
    ? demoBusy(BARBERS.map((b) => b.id), day.start, day.end).filter(
        (f) => !timeOff.some((t) => t.barberId === f.barberId && overlaps(t, f)),
      )
    : [];

  let workMin = 0;
  let bookedMin = 0;

  const columns: BarberColumn[] = BARBERS.map((barber) => {
    const shift = barber.hours[weekday] ?? null;
    const blocks: ScheduleBlock[] = [];
    if (shift) {
      for (const br of barber.breaks) {
        if (br.weekdays && !br.weekdays.includes(weekday)) continue;
        blocks.push({ kind: "break", startMin: br.startMin, endMin: br.endMin });
      }
    }
    for (const t of timeOff.filter((t) => t.barberId === barber.id)) {
      blocks.push({
        kind: "time_off",
        startMin: minutesOn(date, t.start),
        endMin: minutesOn(date, t.end),
        id: t.id,
        timeOffKind: t.kind,
        note: t.note,
      });
    }
    for (const f of filler.filter((f) => f.barberId === barber.id)) {
      blocks.push({ kind: "demo", startMin: minutesOn(date, f.start), endMin: minutesOn(date, f.end) });
    }
    for (const b of confirmed.filter((b) => b.barberId === barber.id)) {
      blocks.push({ kind: "booking", startMin: minutesOn(date, b.start), endMin: minutesOn(date, b.end), booking: b });
    }
    blocks.sort((a, b) => a.startMin - b.startMin);

    if (shift) {
      const offMin = blocks
        .filter((b) => b.kind === "break" || b.kind === "time_off")
        .reduce((sum, b) => sum + overlapMin(b, shift), 0);
      workMin += Math.max(0, shift.endMin - shift.startMin - offMin);
      bookedMin += blocks
        .filter((b) => b.kind === "booking" || b.kind === "demo")
        .reduce((sum, b) => sum + overlapMin(b, shift), 0);
    }
    return { id: barber.id, name: barber.name, shift: shift ? { ...shift } : null, blocks };
  });

  return {
    date,
    today: shopDateKey(now),
    columns,
    bookings,
    stats: {
      appointments: confirmed.length,
      cancelled: bookings.length - confirmed.length,
      revenueUsd: confirmed.reduce((sum, b) => sum + b.priceUsd, 0),
      utilization: workMin > 0 ? Math.min(1, bookedMin / workMin) : 0,
      nextUp: confirmed.find((b) => b.start > now) ?? null,
    },
    demoFiller: demoFillerEnabled(),
  };
}

const overlapMin = (a: { startMin: number; endMin: number }, b: { startMin: number; endMin: number }) =>
  Math.max(0, Math.min(a.endMin, b.endMin) - Math.max(a.startMin, b.startMin));

export async function getBookingForAdmin(id: string): Promise<AdminBooking | null> {
  const b = await getRepository().findBookingById(id);
  return b ? toAdminBooking(b) : null;
}

export interface AdminTimeOff {
  id: string;
  barberId: string;
  barberName: string;
  start: number;
  end: number;
  kind: TimeOffKind;
  note: string;
}

/** Time off from today through the next 60 days. */
export async function getUpcomingTimeOff(now = Date.now()): Promise<AdminTimeOff[]> {
  const today = shopDateKey(now);
  const rows = await getRepository().listTimeOff(shopDayRange(today).start, shopDayRange(addDays(today, 60)).end);
  return rows.map((t) => ({ ...t, barberName: getBarber(t.barberId)?.name ?? t.barberId }));
}

/** Everything the schedule page needs, read at one instant. */
export async function loadSchedulePage(rawDate: string | undefined, bookingId: string | undefined) {
  const now = Date.now();
  const date = isDateKey(rawDate) ? rawDate : shopDateKey(now);
  const [day, selected] = await Promise.all([
    getDaySchedule(date, now),
    bookingId ? getBookingForAdmin(bookingId) : Promise.resolve(null),
  ]);
  return { now, day, selected };
}

export async function loadTimeOffPage() {
  const now = Date.now();
  return { today: shopDateKey(now), upcoming: await getUpcomingTimeOff(now) };
}
