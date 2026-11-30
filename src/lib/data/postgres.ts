import { Pool } from "@neondatabase/serverless";
import { and, asc, eq, gt, gte, inArray, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { BARBERS } from "@/content/barbers";
import { SERVICES } from "@/content/services";
import { bookings, timeOff } from "./schema";
import type { BookingRecord, Repository, TimeOffRecord } from "./types";

/**
 * Postgres (Neon) repository.
 *
 * Uses the WebSocket Pool driver rather than neon-http because booking needs an
 * interactive transaction: take a per-barber advisory lock, re-check overlaps, insert.
 * The bookings EXCLUDE constraint is the last line of defence if that logic is ever bypassed.
 */

type Db = ReturnType<typeof drizzle>;
const globalDb = globalThis as unknown as { __fadeDb?: Db };

function db(url: string): Db {
  // One pool per server instance (survives dev hot reloads).
  globalDb.__fadeDb ??= drizzle({ client: new Pool({ connectionString: url }) });
  return globalDb.__fadeDb;
}

type Row = typeof bookings.$inferSelect;

function toRecord(row: Row): BookingRecord {
  return {
    id: row.id,
    barberId: row.barberId,
    serviceId: row.serviceId,
    start: row.startsAt.getTime(),
    end: row.endsAt.getTime(),
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    status: row.status,
    createdAt: row.createdAt.getTime(),
    cancelledAt: row.cancelledAt?.getTime() ?? null,
  };
}

/** Postgres "exclusion_violation": the EXCLUDE constraint caught an overlap. */
function isOverlapViolation(err: unknown): boolean {
  for (let e = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: string }).code === "23P01") return true;
  }
  return false;
}

export function createPostgresRepository(url: string): Repository {
  return {
    async listServices() {
      return SERVICES;
    },

    async listBarbers() {
      return BARBERS;
    },

    async listBusy(barberIds, from, to) {
      if (barberIds.length === 0) return [];
      const fromD = new Date(from);
      const toD = new Date(to);
      const [booked, off] = await Promise.all([
        db(url)
          .select({ barberId: bookings.barberId, start: bookings.startsAt, end: bookings.endsAt })
          .from(bookings)
          .where(
            and(
              inArray(bookings.barberId, barberIds),
              eq(bookings.status, "confirmed"),
              lt(bookings.startsAt, toD),
              gt(bookings.endsAt, fromD),
            ),
          ),
        db(url)
          .select({ barberId: timeOff.barberId, start: timeOff.startsAt, end: timeOff.endsAt })
          .from(timeOff)
          .where(and(inArray(timeOff.barberId, barberIds), lt(timeOff.startsAt, toD), gt(timeOff.endsAt, fromD))),
      ]);
      return [...booked, ...off].map((r) => ({ barberId: r.barberId, start: r.start.getTime(), end: r.end.getTime() }));
    },

    async insertBookingIfFree(draft) {
      const start = new Date(draft.start);
      const end = new Date(draft.end);
      try {
        return await db(url).transaction(async (tx) => {
          // Serialize bookings per barber for the rest of this transaction.
          await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`barber:${draft.barberId}`}))`);

          const [clash] = await tx
            .select({ id: bookings.id })
            .from(bookings)
            .where(
              and(
                eq(bookings.barberId, draft.barberId),
                eq(bookings.status, "confirmed"),
                lt(bookings.startsAt, end),
                gt(bookings.endsAt, start),
              ),
            )
            .limit(1);
          const [offClash] = clash
            ? [clash]
            : await tx
                .select({ id: timeOff.id })
                .from(timeOff)
                .where(and(eq(timeOff.barberId, draft.barberId), lt(timeOff.startsAt, end), gt(timeOff.endsAt, start)))
                .limit(1);
          if (offClash) return { ok: false, reason: "conflict" } as const;

          const [row] = await tx
            .insert(bookings)
            .values({
              barberId: draft.barberId,
              serviceId: draft.serviceId,
              startsAt: start,
              endsAt: end,
              customerName: draft.customerName,
              customerPhone: draft.customerPhone,
              cancelTokenHash: draft.cancelTokenHash,
            })
            .returning();
          return { ok: true, booking: toRecord(row) } as const;
        });
      } catch (err) {
        if (isOverlapViolation(err)) return { ok: false, reason: "conflict" };
        throw err;
      }
    },

    async findBookingByTokenHash(hash) {
      const [row] = await db(url).select().from(bookings).where(eq(bookings.cancelTokenHash, hash)).limit(1);
      return row ? toRecord(row) : null;
    },

    async cancelBooking(id) {
      // Only flips confirmed -> cancelled; a repeat cancel just returns the row as is.
      const [updated] = await db(url)
        .update(bookings)
        .set({ status: "cancelled", cancelledAt: new Date() })
        .where(and(eq(bookings.id, id), eq(bookings.status, "confirmed")))
        .returning();
      if (updated) return toRecord(updated);
      const [row] = await db(url).select().from(bookings).where(eq(bookings.id, id)).limit(1);
      return row ? toRecord(row) : null;
    },

    async listBookings(from, to) {
      const rows = await db(url)
        .select()
        .from(bookings)
        .where(and(gte(bookings.startsAt, new Date(from)), lt(bookings.startsAt, new Date(to))))
        .orderBy(asc(bookings.startsAt));
      return rows.map(toRecord);
    },

    async findBookingById(id) {
      if (!UUID_RE.test(id)) return null; // a malformed uuid would be a query error, not "not found"
      const [row] = await db(url).select().from(bookings).where(eq(bookings.id, id)).limit(1);
      return row ? toRecord(row) : null;
    },

    async listTimeOff(from, to) {
      const rows = await db(url)
        .select()
        .from(timeOff)
        .where(and(lt(timeOff.startsAt, new Date(to)), gt(timeOff.endsAt, new Date(from))))
        .orderBy(asc(timeOff.startsAt));
      return rows.map(toTimeOff);
    },

    async addTimeOff(draft) {
      const start = new Date(draft.start);
      const end = new Date(draft.end);
      return db(url).transaction(async (tx) => {
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`barber:${draft.barberId}`}))`);
        const clashes = await tx
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.barberId, draft.barberId),
              eq(bookings.status, "confirmed"),
              lt(bookings.startsAt, end),
              gt(bookings.endsAt, start),
            ),
          )
          .orderBy(asc(bookings.startsAt));
        if (clashes.length > 0) return { ok: false, reason: "conflict", bookings: clashes.map(toRecord) } as const;

        const [row] = await tx
          .insert(timeOff)
          .values({ barberId: draft.barberId, startsAt: start, endsAt: end, kind: draft.kind, note: draft.note })
          .returning();
        return { ok: true, timeOff: toTimeOff(row) } as const;
      });
    },

    async deleteTimeOff(id) {
      if (!UUID_RE.test(id)) return false;
      const deleted = await db(url).delete(timeOff).where(eq(timeOff.id, id)).returning({ id: timeOff.id });
      return deleted.length > 0;
    },
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toTimeOff(row: typeof timeOff.$inferSelect): TimeOffRecord {
  return {
    id: row.id,
    barberId: row.barberId,
    start: row.startsAt.getTime(),
    end: row.endsAt.getTime(),
    kind: row.kind,
    note: row.note,
  };
}
