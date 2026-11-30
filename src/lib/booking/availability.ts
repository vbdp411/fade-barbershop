import type { Barber } from "@/content/barbers";
import type { Service } from "@/content/services";
import { getRepository } from "@/lib/data";
import {
  DEFAULT_RULES,
  availableDays,
  isDateInWindow,
  slotsForDay,
  type BusyInterval,
} from "@/lib/slots/engine";
import { addDays, shopDateKey, shopDayRange, type DateKey } from "@/lib/time";

export const ANY_BARBER = "any";

export class AvailabilityError extends Error {
  constructor(public code: "unknown_service" | "unknown_barber" | "barber_doesnt_do_service") {
    super(code);
  }
}

export interface Context {
  service: Service;
  barbers: Barber[];
  catalog: Barber[];
}

/** Resolve service + candidate barbers ("any" = everyone who does the service). */
export async function resolveContext(serviceId: string, barberId: string): Promise<Context> {
  const repo = getRepository();
  const [services, catalog] = await Promise.all([repo.listServices(), repo.listBarbers()]);
  const service = services.find((s) => s.id === serviceId);
  if (!service) throw new AvailabilityError("unknown_service");

  if (barberId === ANY_BARBER) {
    return { service, catalog, barbers: catalog.filter((b) => b.serviceIds.includes(service.id)) };
  }
  const barber = catalog.find((b) => b.id === barberId);
  if (!barber) throw new AvailabilityError("unknown_barber");
  if (!barber.serviceIds.includes(service.id)) throw new AvailabilityError("barber_doesnt_do_service");
  return { service, catalog, barbers: [barber] };
}

export async function loadBusy(barbers: Barber[], from: DateKey, toInclusive: DateKey): Promise<BusyInterval[]> {
  return getRepository().listBusy(
    barbers.map((b) => b.id),
    shopDayRange(from).start,
    shopDayRange(toInclusive).end,
  );
}

export async function getDays(serviceId: string, barberId: string, now: number) {
  const ctx = await resolveContext(serviceId, barberId);
  const today = shopDateKey(now);
  const busy = await loadBusy(ctx.barbers, today, addDays(today, DEFAULT_RULES.horizonDays));
  return {
    today,
    days: availableDays({ durationMin: ctx.service.durationMin, barbers: ctx.barbers, busy, now }),
  };
}

export async function getSlots(serviceId: string, barberId: string, date: DateKey, now: number) {
  const ctx = await resolveContext(serviceId, barberId);
  if (!isDateInWindow(date, now)) return [];
  const busy = await loadBusy(ctx.barbers, date, date);
  return slotsForDay({ date, durationMin: ctx.service.durationMin, barbers: ctx.barbers, busy, now });
}
