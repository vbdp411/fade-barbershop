import { SHOP } from "@/content/shop";
import type { BookingView } from "./manage";

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const escape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** RFC 5545 event. Times are UTC ("Z"), so every calendar app shows the right local time. */
export function buildIcs(view: BookingView, manageUrl: string): string {
  const { booking } = view;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FADE Barbershop//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.id}@fade-barbershop`,
    `DTSTAMP:${stamp(booking.createdAt)}`,
    `DTSTART:${stamp(booking.start)}`,
    `DTEND:${stamp(booking.end)}`,
    `SUMMARY:${escape(`${view.serviceName} with ${view.barberName.split(" ")[0]} at FADE`)}`,
    `LOCATION:${escape(`${SHOP.street}, ${SHOP.city}`)}`,
    `DESCRIPTION:${escape(`Need to cancel? ${manageUrl}\n\n${SHOP.disclaimer}`)}`,
    `URL:${manageUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Haircut at FADE in 2 hours",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
