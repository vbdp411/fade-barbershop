// Fictional shop details. 555-01XX numbers are reserved for fiction.
export const SHOP = {
  name: "FADE",
  tagline: "Barbershop",
  street: "1428 Pole Street",
  city: "Brooklyn, NY 11211",
  phoneDigits: "7185550147",
  hoursLabel: "Open daily, 10 AM – 9 PM",
  timezoneNote: "All times are Eastern Time (ET).",
  disclaimer: "Portfolio demo project. Bookings are not real.",
} as const;

export const HOW_IT_GOES = [
  {
    n: "01",
    title: "Consultation",
    body: "Tell us what's working and what isn't. Bring a photo if you've got one. We'll be straight with you about what your hair will actually do.",
  },
  {
    n: "02",
    title: "Wash",
    body: "Shampoo, conditioner, and a scalp scrub that'll make you forget your inbox. Clean hair cuts cleaner.",
  },
  {
    n: "03",
    title: "Cut",
    body: "Clippers, scissors, or both. Fades get blended by hand, lines get finished with a straight razor. No rushing.",
  },
  {
    n: "04",
    title: "Style",
    body: "The right product, a quick lesson so you can do it yourself tomorrow, and a mirror check from every angle.",
  },
] as const;

export const MARQUEE_SERVICES = [
  "Cuts",
  "Fades",
  "Beard Trims",
  "Hot Towel Shaves",
  "Kids Cuts",
  "Gray Blending",
  "Line-Ups",
];

export const MARQUEE_TAGLINES = [
  "Walk in sharp",
  "Walk out sharper",
  "Book in under a minute",
  "No waiting around",
];
