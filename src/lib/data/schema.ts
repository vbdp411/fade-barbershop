import { sql } from "drizzle-orm";
import { check, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

/**
 * Postgres schema. Barbers and services stay in code (src/content) for now;
 * the database only holds what changes at runtime: bookings and time off.
 */

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export const bookingStatus = pgEnum("booking_status", ["confirmed", "cancelled"]);
export const timeOffKind = pgEnum("time_off_kind", ["break", "day_off"]);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    barberId: text("barber_id").notNull(),
    serviceId: text("service_id").notNull(),
    startsAt: ts("starts_at").notNull(),
    endsAt: ts("ends_at").notNull(),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    status: bookingStatus("status").notNull().default("confirmed"),
    /** SHA-256 of the manage-link token; the token itself is never stored. */
    cancelTokenHash: text("cancel_token_hash").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
    cancelledAt: ts("cancelled_at"),
  },
  (t) => [
    uniqueIndex("bookings_cancel_token_hash_idx").on(t.cancelTokenHash),
    index("bookings_barber_starts_idx").on(t.barberId, t.startsAt),
    check("bookings_range_check", sql`${t.endsAt} > ${t.startsAt}`),
    // A no-overlap EXCLUDE constraint is added in a custom migration (drizzle can't express it).
  ],
);

export const timeOff = pgTable(
  "time_off",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    barberId: text("barber_id").notNull(),
    startsAt: ts("starts_at").notNull(),
    endsAt: ts("ends_at").notNull(),
    kind: timeOffKind("kind").notNull(),
    note: text("note").notNull().default(""),
  },
  (t) => [
    index("time_off_barber_starts_idx").on(t.barberId, t.startsAt),
    check("time_off_range_check", sql`${t.endsAt} > ${t.startsAt}`),
  ],
);
