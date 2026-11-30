export type ServiceId =
  | "haircut"
  | "haircut-beard"
  | "beard-trim"
  | "hot-towel-shave"
  | "kids-cut"
  | "gray-blending";

export interface Service {
  id: ServiceId;
  name: string;
  durationMin: number;
  priceUsd: number;
  blurb: string;
}

export const SERVICES: Service[] = [
  {
    id: "haircut",
    name: "Haircut",
    durationMin: 60,
    priceUsd: 45,
    blurb: "Consultation, wash, cut, and style. Clippers, scissors, or both: whatever your hair actually needs.",
  },
  {
    id: "haircut-beard",
    name: "Haircut + Beard",
    durationMin: 90,
    priceUsd: 65,
    blurb: "The full reset. A cut, a beard shape-up with a straight-razor line, and a hot towel to finish.",
  },
  {
    id: "beard-trim",
    name: "Beard Trim",
    durationMin: 30,
    priceUsd: 25,
    blurb: "Shape, line up, tame. Cheeks and neck cleaned with a straight razor so it grows back even.",
  },
  {
    id: "hot-towel-shave",
    name: "Hot Towel Shave",
    durationMin: 45,
    priceUsd: 40,
    blurb: "Old-school straight-razor shave. Hot towels, warm lather, cold finish. Easily the best 45 minutes of your week.",
  },
  {
    id: "kids-cut",
    name: "Kids Cut",
    durationMin: 45,
    priceUsd: 30,
    blurb: "For the 12-and-under crowd. Patient hands, no rush, and a high five at the mirror.",
  },
  {
    id: "gray-blending",
    name: "Gray Blending",
    durationMin: 30,
    priceUsd: 35,
    blurb: "Softens the gray instead of hiding it. Looks natural, grows out clean, done in half an hour.",
  },
];

export const getService = (id: string) => SERVICES.find((s) => s.id === id);
