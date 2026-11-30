import { withDemoFiller } from "./demoFiller";
import { memoryRepository } from "./memory";
import { createPostgresRepository } from "./postgres";
import type { Repository } from "./types";

let cached: Repository | undefined;

/** "Already booked" demo slots are on unless DEMO_FILLER=off. */
export const demoFillerEnabled = () => process.env.DEMO_FILLER !== "off";

/**
 * The one place that decides where data lives:
 * Postgres when DATABASE_URL is set, otherwise in-process memory.
 * Demo filler is layered on top (see demoFiller.ts).
 */
export function getRepository(): Repository {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    const base = url ? createPostgresRepository(url) : memoryRepository;
    cached = demoFillerEnabled() ? withDemoFiller(base) : base;
  }
  return cached;
}

export type * from "./types";
