import type { BookingRecord } from "@/lib/data/types";

export type BookingEvent = "created" | "cancelled";

/**
 * Notification hook, called after a booking is created or cancelled.
 *
 * Intentionally a no-op for now. To add a Telegram bot later, send the message
 * from here (e.g. fetch the Bot API with TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID
 * from env). Nothing else in the app has to change.
 *
 * Callers never await failures from this: a broken notifier must not break a booking.
 */
export async function notifyBooking(event: BookingEvent, booking: BookingRecord): Promise<void> {
  void event;
  void booking;
}

/** Fire-and-forget wrapper used by the booking flow. */
export function notifyBookingSafely(event: BookingEvent, booking: BookingRecord): void {
  notifyBooking(event, booking).catch((err) => {
    console.error(`notifyBooking(${event}) failed`, err);
  });
}
