import type { Barber } from "@/content/barbers";
import type { Service } from "@/content/services";
import type { BusyInterval } from "@/lib/slots/engine";

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingRecord {
  id: string;
  barberId: string;
  serviceId: string;
  start: number; // UTC ms
  end: number; // UTC ms
  customerName: string;
  customerPhone: string; // 10 digits
  status: BookingStatus;
  createdAt: number;
  cancelledAt: number | null;
}

export interface NewBooking {
  barberId: string;
  serviceId: string;
  start: number;
  end: number;
  customerName: string;
  customerPhone: string;
  cancelTokenHash: string;
}

export type TimeOffKind = "break" | "day_off";

export interface TimeOffRecord {
  id: string;
  barberId: string;
  start: number;
  end: number;
  kind: TimeOffKind;
  note: string;
}

export type InsertResult = { ok: true; booking: BookingRecord } | { ok: false; reason: "conflict" };

export interface NewTimeOff {
  barberId: string;
  start: number;
  end: number;
  kind: TimeOffKind;
  note: string;
}

/** Time off can't be placed over confirmed bookings; those come back so the admin can deal with them. */
export type AddTimeOffResult =
  | { ok: true; timeOff: TimeOffRecord }
  | { ok: false; reason: "conflict"; bookings: BookingRecord[] };

/** Storage boundary: in-memory (no DATABASE_URL) or Postgres via Neon + Drizzle. */
export interface Repository {
  listServices(): Promise<Service[]>;
  listBarbers(): Promise<Barber[]>;

  /** Confirmed bookings + time off for these barbers overlapping [from, to). */
  listBusy(barberIds: string[], from: number, to: number): Promise<BusyInterval[]>;

  /**
   * Atomically: lock the barber, re-check overlaps against confirmed bookings
   * and time off, insert. Returns a conflict instead of double-booking.
   */
  insertBookingIfFree(draft: NewBooking): Promise<InsertResult>;

  findBookingByTokenHash(hash: string): Promise<BookingRecord | null>;
  cancelBooking(id: string): Promise<BookingRecord | null>;

  /* ---- Admin ---- */

  /** All bookings (any status) starting in [from, to), ordered by start. */
  listBookings(from: number, to: number): Promise<BookingRecord[]>;
  findBookingById(id: string): Promise<BookingRecord | null>;
  /** Time off overlapping [from, to), ordered by start. */
  listTimeOff(from: number, to: number): Promise<TimeOffRecord[]>;
  /** Same per-barber lock as booking, so time off and a booking can't race into the same slot. */
  addTimeOff(draft: NewTimeOff): Promise<AddTimeOffResult>;
  deleteTimeOff(id: string): Promise<boolean>;
}
