import { getBarber } from "@/content/barbers";
import { getService } from "@/content/services";
import { getRepository } from "@/lib/data";
import type { BookingRecord } from "@/lib/data/types";
import { notifyBookingSafely } from "@/lib/notify";
import { hashToken, isPlausibleToken } from "./token";

export interface BookingView {
  booking: BookingRecord;
  serviceName: string;
  priceUsd: number;
  durationMin: number;
  barberName: string;
  isPast: boolean;
}

export async function getBookingByToken(token: string, now = Date.now()): Promise<BookingView | null> {
  if (!isPlausibleToken(token)) return null;
  const booking = await getRepository().findBookingByTokenHash(hashToken(token));
  if (!booking) return null;
  const service = getService(booking.serviceId);
  const barber = getBarber(booking.barberId);
  return {
    booking,
    serviceName: service?.name ?? "Appointment",
    priceUsd: service?.priceUsd ?? 0,
    durationMin: Math.round((booking.end - booking.start) / 60_000),
    barberName: barber?.name ?? "Your barber",
    isPast: booking.start <= now,
  };
}

export type CancelResult = { ok: true } | { ok: false; error: "not_found" | "already_started" };

export async function cancelByToken(token: string, now = Date.now()): Promise<CancelResult> {
  const view = await getBookingByToken(token, now);
  if (!view) return { ok: false, error: "not_found" };
  if (view.booking.status === "cancelled") return { ok: true };
  if (view.isPast) return { ok: false, error: "already_started" };

  const cancelled = await getRepository().cancelBooking(view.booking.id);
  if (cancelled) notifyBookingSafely("cancelled", cancelled);
  return { ok: true };
}
