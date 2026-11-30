import type { PortraitId } from "@/content/barbers";
import type { DateKey } from "@/lib/time";

export type StepId = "service" | "barber" | "date" | "time" | "details";

export const STEPS: { id: StepId; label: string }[] = [
  { id: "service", label: "Service" },
  { id: "barber", label: "Barber" },
  { id: "date", label: "Date" },
  { id: "time", label: "Time" },
  { id: "details", label: "Details" },
];

export const ANY = "any";

export interface ServiceOption {
  id: string;
  name: string;
  durationMin: number;
  priceUsd: number;
}

export interface BarberOption {
  id: string;
  name: string;
  firstName: string;
  specialty: string;
  serviceIds: string[];
  portrait: PortraitId;
}

export interface Selection {
  service: string | null;
  barber: string | null; // barber id or "any"
  date: DateKey | null;
  time: string | null; // ISO instant
}

export interface DaysResponse {
  today: DateKey;
  days: { date: DateKey; available: boolean }[];
}

export interface SlotsResponse {
  date: DateKey;
  slots: { start: string; label: string }[];
}

export interface Alternative {
  start: string;
  label: string;
  dateLabel: string;
}
