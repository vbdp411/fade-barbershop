import { BARBERS } from "@/content/barbers";
import { SERVICES } from "@/content/services";
import { overlaps, type BusyInterval } from "@/lib/slots/engine";
import type {
  AddTimeOffResult,
  BookingRecord,
  InsertResult,
  NewBooking,
  NewTimeOff,
  Repository,
  TimeOffRecord,
} from "./types";

/**
 * In-memory repository, used when DATABASE_URL isn't set (local dev, tests).
 *
 * Data lives for the life of the server process only. A per-barber async lock
 * mimics the transaction + advisory lock the Postgres repository uses.
 */
interface Store {
  bookings: (BookingRecord & { cancelTokenHash: string })[];
  timeOff: TimeOffRecord[];
  locks: Map<string, Promise<unknown>>;
}

const globalStore = globalThis as unknown as { __fadeStore?: Store };

function store(): Store {
  globalStore.__fadeStore ??= { bookings: [], timeOff: [], locks: new Map() };
  return globalStore.__fadeStore;
}

async function withLock<T>(key: string, fn: () => Promise<T> | T): Promise<T> {
  const { locks } = store();
  const prev = locks.get(key) ?? Promise.resolve();
  const run = prev.then(fn, fn);
  locks.set(key, run.catch(() => undefined));
  return run;
}

function publicRecord(record: Store["bookings"][number]): BookingRecord {
  const copy: Partial<Store["bookings"][number]> = { ...record };
  delete copy.cancelTokenHash;
  return copy as BookingRecord;
}

export const memoryRepository: Repository = {
  async listServices() {
    return SERVICES;
  },

  async listBarbers() {
    return BARBERS;
  },

  async listBusy(barberIds, from, to) {
    const range = { start: from, end: to };
    const s = store();
    const busy: BusyInterval[] = [];
    for (const b of s.bookings) {
      if (b.status === "confirmed" && barberIds.includes(b.barberId) && overlaps(b, range)) {
        busy.push({ barberId: b.barberId, start: b.start, end: b.end });
      }
    }
    for (const t of s.timeOff) {
      if (barberIds.includes(t.barberId) && overlaps(t, range)) {
        busy.push({ barberId: t.barberId, start: t.start, end: t.end });
      }
    }
    return busy;
  },

  insertBookingIfFree(draft: NewBooking): Promise<InsertResult> {
    return withLock(`barber:${draft.barberId}`, () => {
      const s = store();
      const clash =
        s.bookings.some((b) => b.barberId === draft.barberId && b.status === "confirmed" && overlaps(b, draft)) ||
        s.timeOff.some((t) => t.barberId === draft.barberId && overlaps(t, draft));
      if (clash) return { ok: false, reason: "conflict" } as const;

      const record = {
        id: crypto.randomUUID(),
        ...draft,
        status: "confirmed" as const,
        createdAt: Date.now(),
        cancelledAt: null,
      };
      s.bookings.push(record);
      return { ok: true, booking: publicRecord(record) } as const;
    });
  },

  async findBookingByTokenHash(hash) {
    const found = store().bookings.find((b) => b.cancelTokenHash === hash);
    return found ? publicRecord(found) : null;
  },

  async cancelBooking(id) {
    const found = store().bookings.find((b) => b.id === id);
    if (!found) return null;
    if (found.status === "confirmed") {
      found.status = "cancelled";
      found.cancelledAt = Date.now();
    }
    return publicRecord(found);
  },

  async listBookings(from, to) {
    return store()
      .bookings.filter((b) => b.start >= from && b.start < to)
      .sort((a, b) => a.start - b.start)
      .map(publicRecord);
  },

  async findBookingById(id) {
    const found = store().bookings.find((b) => b.id === id);
    return found ? publicRecord(found) : null;
  },

  async listTimeOff(from, to) {
    const range = { start: from, end: to };
    return store()
      .timeOff.filter((t) => overlaps(t, range))
      .sort((a, b) => a.start - b.start)
      .map((t) => ({ ...t }));
  },

  addTimeOff(draft: NewTimeOff): Promise<AddTimeOffResult> {
    return withLock(`barber:${draft.barberId}`, () => {
      const s = store();
      const clashes = s.bookings.filter(
        (b) => b.barberId === draft.barberId && b.status === "confirmed" && overlaps(b, draft),
      );
      if (clashes.length > 0) return { ok: false, reason: "conflict", bookings: clashes.map(publicRecord) } as const;

      const record: TimeOffRecord = { id: crypto.randomUUID(), ...draft };
      s.timeOff.push(record);
      return { ok: true, timeOff: { ...record } } as const;
    });
  },

  async deleteTimeOff(id) {
    const s = store();
    const before = s.timeOff.length;
    s.timeOff = s.timeOff.filter((t) => t.id !== id);
    return s.timeOff.length < before;
  },
};
