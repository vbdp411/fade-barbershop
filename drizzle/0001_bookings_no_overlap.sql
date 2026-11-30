-- Database-level guarantee against double-booking: no two confirmed bookings
-- for the same barber may overlap. The app already serializes inserts with an
-- advisory lock; this catches anything that slips past it.
CREATE EXTENSION IF NOT EXISTS btree_gist;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlap"
  EXCLUDE USING gist (
    "barber_id" WITH =,
    tstzrange("starts_at", "ends_at", '[)') WITH &&
  ) WHERE ("status" = 'confirmed');
