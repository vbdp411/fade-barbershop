import type { BarberSchedule } from "@/lib/slots/engine";
import type { ServiceId } from "./services";

export type PortraitId = "marco" | "dee" | "sam";

export interface Barber extends BarberSchedule {
  id: string;
  name: string;
  firstName: string;
  specialty: string;
  years: number;
  bio: string;
  serviceIds: ServiceId[];
  portrait: PortraitId;
}

const h = (hour: number, min = 0) => hour * 60 + min;

// Fictional barbers. Schedules deliberately differ so "Any available" matters:
// Sam alone works Mondays, Dee alone does hot towel shaves.
export const BARBERS: Barber[] = [
  {
    id: "marco",
    name: "Marco Reyes",
    firstName: "Marco",
    specialty: "Skin fades & tapers",
    years: 12,
    bio: "Marco has been blending fades since before it was a TikTok trend. Precise, quick, and weirdly calming to talk to.",
    serviceIds: ["haircut", "haircut-beard", "beard-trim", "kids-cut"],
    portrait: "marco",
    hours: {
      2: { startMin: h(10), endMin: h(19) },
      3: { startMin: h(10), endMin: h(19) },
      4: { startMin: h(10), endMin: h(19) },
      5: { startMin: h(10), endMin: h(19) },
      6: { startMin: h(10), endMin: h(19) },
    },
    breaks: [{ startMin: h(14), endMin: h(14, 30) }],
  },
  {
    id: "dee",
    name: "Dee Okafor",
    firstName: "Dee",
    specialty: "Beards & straight-razor shaves",
    years: 9,
    bio: "Dee treats a beard like a sculpture and a hot towel shave like a ritual. Bring your patchiest beard. Dee likes a challenge.",
    serviceIds: ["haircut", "haircut-beard", "beard-trim", "hot-towel-shave", "gray-blending"],
    portrait: "dee",
    hours: {
      0: { startMin: h(10), endMin: h(18) },
      3: { startMin: h(11), endMin: h(21) },
      4: { startMin: h(11), endMin: h(21) },
      5: { startMin: h(11), endMin: h(21) },
      6: { startMin: h(11), endMin: h(21) },
    },
    breaks: [{ startMin: h(16), endMin: h(16, 30) }],
  },
  {
    id: "sam",
    name: "Sam Lindqvist",
    firstName: "Sam",
    specialty: "Scissor cuts, kids & gray blending",
    years: 6,
    bio: "Sam is a scissor-over-comb person in a clipper world. Great with first haircuts, nervous clients, and anyone going a little gray.",
    serviceIds: ["haircut", "beard-trim", "kids-cut", "gray-blending"],
    portrait: "sam",
    hours: {
      1: { startMin: h(12), endMin: h(21) },
      2: { startMin: h(12), endMin: h(21) },
      3: { startMin: h(12), endMin: h(21) },
      4: { startMin: h(12), endMin: h(21) },
      5: { startMin: h(12), endMin: h(21) },
      6: { startMin: h(10), endMin: h(16) },
    },
    breaks: [{ weekdays: [1, 2, 3, 4, 5], startMin: h(17), endMin: h(17, 30) }],
  },
];

export const getBarber = (id: string) => BARBERS.find((b) => b.id === id);
export const BARBER_ORDER = BARBERS.map((b) => b.id);
