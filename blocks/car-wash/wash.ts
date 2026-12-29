/** Every price, minute and opening hour on the page comes from this file. */

export type StationId = "rinse" | "foam" | "brush" | "wax" | "dry";
export type ProgrammeId = "quick" | "foam" | "scrub" | "lot";
export type SizeId = "small" | "family" | "van";

export type Station = {
  id: StationId;
  name: string;
  minutes: number;
  /** Where the post stands on the drawn lane. */
  x: number;
  does: string;
  skipped: string;
};

export const STATIONS: Station[] = [
  {
    id: "rinse",
    name: "Pre-rinse",
    minutes: 4,
    x: 430,
    does: "Cold water at high pressure. Grit and loose mud go first, so nothing scratches.",
    skipped: "",
  },
  {
    id: "foam",
    name: "Foam",
    minutes: 6,
    x: 637,
    does: "Thick foam sits on the paint, loosens the road film and is rinsed off.",
    skipped: "Not in this programme. The road film stays on.",
  },
  {
    id: "brush",
    name: "Brushes",
    minutes: 6,
    x: 845,
    does: "Soft brushes and a wool mitt, by hand, until the last grey haze is gone.",
    skipped: "Not in this programme. A light haze stays on.",
  },
  {
    id: "wax",
    name: "Wax",
    minutes: 8,
    x: 1052,
    does: "A thin coat of liquid wax, wiped even. Rain rolls off it.",
    skipped: "Not in this programme. Clean, but no extra shine.",
  },
  {
    id: "dry",
    name: "Dry",
    minutes: 4,
    x: 1260,
    does: "Warm air first, then two clean towels. No water marks.",
    skipped: "",
  },
];

export type Programme = {
  id: ProgrammeId;
  name: string;
  stations: StationId[];
  steps: string;
  price: Record<SizeId, number>;
  result: string;
};

export const PROGRAMMES: Programme[] = [
  {
    id: "quick",
    name: "Quick rinse",
    stations: ["rinse", "dry"],
    steps: "Pre-rinse and dry",
    price: { small: 7, family: 9, van: 13 },
    result: "The mud is off. A grey film stays, and that is fine for a Tuesday.",
  },
  {
    id: "foam",
    name: "Foam wash",
    stations: ["rinse", "foam", "dry"],
    steps: "Adds foam",
    price: { small: 11, family: 14, van: 19 },
    result: "Clean from three steps away. Up close there is still a light haze.",
  },
  {
    id: "scrub",
    name: "Full scrub",
    stations: ["rinse", "foam", "brush", "dry"],
    steps: "Adds foam and brushes",
    price: { small: 15, family: 19, van: 26 },
    result: "Properly clean, wheels and door handles too.",
  },
  {
    id: "lot",
    name: "The lot",
    stations: ["rinse", "foam", "brush", "wax", "dry"],
    steps: "All five, with wax",
    price: { small: 21, family: 26, van: 36 },
    result: "Clean, waxed and shining. Park it where people can see it.",
  },
];

export const SIZES: { id: SizeId; name: string; car: string; like: string; pass: number }[] = [
  { id: "small", name: "Small", car: "Small car", like: "City cars, two-seaters", pass: 36 },
  { id: "family", name: "Family", car: "Family car", like: "Hatchbacks, estates, SUVs", pass: 45 },
  { id: "van", name: "Van", car: "Van", like: "Vans and campers to 2.4 m", pass: 62 },
];

/** A van takes this much longer in the lane. */
export const VAN_EXTRA = 6;

export type Extra = {
  id: string;
  name: string;
  say: string;
  note: string;
  price: number;
  minutes: number;
};

export const EXTRAS: Extra[] = [
  {
    id: "vacuum",
    name: "Vacuum",
    say: "a vacuum",
    note: "Seats, floor and boot",
    price: 8,
    minutes: 12,
  },
  {
    id: "mats",
    name: "Mats washed",
    say: "the mats",
    note: "Rubber or cloth, handed back dry",
    price: 4,
    minutes: 5,
  },
  {
    id: "glass",
    name: "Glass inside",
    say: "the inside glass",
    note: "All windows and the mirror",
    price: 5,
    minutes: 6,
  },
  {
    id: "dash",
    name: "Dashboard and doors",
    say: "the dashboard",
    note: "Wiped down, no greasy shine",
    price: 6,
    minutes: 8,
  },
  {
    id: "hair",
    name: "Dog hair",
    say: "the dog hair",
    note: "Rubber brush, then patience",
    price: 9,
    minutes: 15,
  },
  {
    id: "seats",
    name: "Seat shampoo",
    say: "a seat shampoo",
    note: "Seats stay damp for a few hours",
    price: 24,
    minutes: 40,
  },
];

export const programmeOf = (id: ProgrammeId) =>
  PROGRAMMES.find((p) => p.id === id) ?? PROGRAMMES[0];
export const sizeOf = (id: SizeId) => SIZES.find((s) => s.id === id) ?? SIZES[0];

export function minutesOf(programme: ProgrammeId, size: SizeId) {
  const { stations } = programmeOf(programme);
  const lane = STATIONS.reduce((sum, s) => sum + (stations.includes(s.id) ? s.minutes : 0), 0);
  return lane + (size === "van" ? VAN_EXTRA : 0);
}

/** The first wash with which paying one by one costs as much as the pass, or more. */
export const paysOffAt = (programme: ProgrammeId, size: SizeId) =>
  Math.ceil(sizeOf(size).pass / programmeOf(programme).price[size]);

/** Cars usually waiting at the start of each hour. */
export const DAYS = [
  { id: "week", name: "Monday to Friday", from: 8, cars: [0, 0, 1, 1, 2, 1, 0, 1, 2, 3, 2] },
  { id: "sat", name: "Saturday", from: 8, cars: [1, 2, 3, 4, 4, 3, 3, 2, 1, 1] },
  { id: "sun", name: "Sunday", from: 9, cars: [0, 1, 2, 3, 2, 2, 1] },
];

/** Minutes until the next car can roll in. */
export const PER_CAR = 8;

export const PHONE = "01632 960418";
export const PHONE_LINK = "tel:+441632960418";
