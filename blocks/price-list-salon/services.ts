export const lengths = ["short", "medium", "long"] as const;
export type Length = (typeof lengths)[number];

export type Service = {
  id: string;
  name: string;
  /** Pounds for short, medium and long hair. */
  price: readonly [number, number, number];
  /** Minutes for short, medium and long hair. */
  minutes: readonly [number, number, number];
};

export type Group = {
  id: string;
  title: string;
  note?: string;
  /** Prices that are already reduced get no student price on top. */
  noStudentPrice?: boolean;
  services: readonly Service[];
};

const same = (n: number) => [n, n, n] as const;

/** The groups stand in two columns on a wide screen and follow each other on a phone. */
export const columns: readonly (readonly Group[])[] = [
  [
    {
      id: "cuts",
      title: "Cuts",
      services: [
        {
          id: "cut-blow-dry",
          name: "Cut and blow dry",
          price: [42, 48, 56],
          minutes: [45, 60, 75],
        },
        { id: "wash-cut", name: "Wash and cut", price: [34, 38, 44], minutes: [35, 45, 50] },
        { id: "dry-trim", name: "Dry trim", price: [22, 26, 30], minutes: [20, 25, 30] },
        { id: "restyle", name: "Complete restyle", price: [58, 66, 76], minutes: [75, 90, 105] },
        { id: "clippers", name: "Clipper cut", price: same(20), minutes: same(25) },
        { id: "fringe", name: "Fringe trim", price: same(8), minutes: same(10) },
      ],
    },
    {
      id: "colour",
      title: "Colour",
      note: "New to our colour? Come in for a skin test at least 48 hours before. It is free.",
      services: [
        { id: "roots", name: "Root tint", price: same(48), minutes: same(75) },
        { id: "tint", name: "All-over tint", price: [58, 70, 86], minutes: [90, 105, 120] },
        { id: "half-head", name: "Half-head foils", price: [72, 86, 102], minutes: [90, 105, 135] },
        {
          id: "full-head",
          name: "Full-head foils",
          price: [94, 112, 138],
          minutes: [120, 150, 180],
        },
        { id: "balayage", name: "Balayage", price: [98, 124, 156], minutes: [120, 150, 195] },
        { id: "face-frame", name: "Face-framing foils", price: [44, 48, 54], minutes: same(60) },
        { id: "gloss", name: "Gloss", price: [28, 34, 40], minutes: [30, 30, 35] },
        { id: "toner", name: "Toner", price: [22, 26, 32], minutes: [20, 20, 25] },
      ],
    },
  ],
  [
    {
      id: "treatments",
      title: "Treatments",
      services: [
        { id: "mask", name: "Moisture mask", price: [16, 20, 26], minutes: [15, 15, 20] },
        { id: "bond", name: "Bond repair", price: [26, 32, 40], minutes: [25, 30, 35] },
        { id: "smoothing", name: "Smoothing", price: [90, 120, 150], minutes: [90, 120, 150] },
        { id: "scrub", name: "Scalp scrub", price: same(18), minutes: same(20) },
        { id: "massage", name: "Head massage", price: same(15), minutes: same(15) },
      ],
    },
    {
      id: "styling",
      title: "Styling",
      services: [
        { id: "blow-dry", name: "Blow dry", price: [24, 30, 38], minutes: [30, 40, 55] },
        { id: "curls", name: "Curls or waves", price: [28, 34, 42], minutes: [35, 45, 60] },
        { id: "plait", name: "Plait", price: [14, 18, 24], minutes: [15, 20, 30] },
        { id: "hair-up", name: "Hair up", price: [45, 52, 60], minutes: [45, 60, 70] },
        { id: "wedding", name: "Wedding trial", price: [60, 70, 80], minutes: [75, 90, 100] },
      ],
    },
    {
      id: "children",
      title: "Children",
      note: "Already reduced, so the student price does not apply here.",
      noStudentPrice: true,
      services: [
        { id: "first-cut", name: "First haircut", price: same(14), minutes: same(30) },
        { id: "under-5", name: "Under five", price: same(12), minutes: same(20) },
        { id: "five-11", name: "Five to eleven", price: [16, 18, 20], minutes: [25, 25, 30] },
        { id: "teens", name: "Twelve to sixteen", price: [24, 28, 32], minutes: [30, 35, 40] },
      ],
    },
  ],
];

/** Already on the list when the page opens. Set it to [] to start empty. */
export const startWith: readonly string[] = ["cut-blow-dry", "mask"];

/** One fifth off, rounded down to the whole pound. */
export const studentPrice = (full: number) => Math.floor((full * 4) / 5);

export function priceOf(group: Group, service: Service, length: number, student: boolean) {
  const full = service.price[length];
  return student && !group.noStudentPrice ? studentPrice(full) : full;
}

export function spell(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h > 0 && `${h} h`, (m > 0 || h === 0) && `${m} min`].filter(Boolean).join(" ");
}

/** The salon is open nine hours a day. */
export const dayMinutes = 9 * 60;
export const days = [
  { id: "tue", name: "Tuesday", student: true },
  { id: "wed", name: "Wednesday", student: true },
  { id: "thu", name: "Thursday", student: true },
  { id: "fri", name: "Friday", student: false },
  { id: "sat", name: "Saturday", student: false },
] as const;
