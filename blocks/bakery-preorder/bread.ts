/** Everything the bakery sells, bakes and knows. Prices in pence, times in minutes after midnight. */

export type BreadId =
  | "country"
  | "tin"
  | "baton"
  | "focaccia"
  | "rye"
  | "plait"
  | "roll"
  | "croissant"
  | "bun"
  | "pretzel"
  | "scone"
  | "doughnut";

export type Bread = {
  id: BreadId;
  name: string;
  /** One of them, for the times and messages: "the country loaves". */
  many: string;
  price: number;
  grams: number;
  allergens: string[];
  /** Minutes after midnight when it leaves the oven. */
  out: number;
  /** Size of its drawing. All breads share one scale. */
  w: number;
  h: number;
};

export const BREADS: Record<BreadId, Bread> = {
  country: {
    id: "country",
    name: "Country loaf",
    many: "country loaves",
    price: 460,
    grams: 800,
    allergens: ["Wheat"],
    out: 300,
    w: 210,
    h: 130,
  },
  tin: {
    id: "tin",
    name: "Tin loaf",
    many: "tin loaves",
    price: 340,
    grams: 600,
    allergens: ["Wheat", "milk"],
    out: 330,
    w: 180,
    h: 126,
  },
  baton: {
    id: "baton",
    name: "Baton",
    many: "batons",
    price: 220,
    grams: 250,
    allergens: ["Wheat"],
    out: 360,
    w: 62,
    h: 184,
  },
  focaccia: {
    id: "focaccia",
    name: "Focaccia",
    many: "focaccias",
    price: 380,
    grams: 350,
    allergens: ["Wheat"],
    out: 540,
    w: 202,
    h: 92,
  },
  rye: {
    id: "rye",
    name: "Dark rye",
    many: "rye loaves",
    price: 540,
    grams: 900,
    allergens: ["Rye"],
    out: 420,
    w: 190,
    h: 106,
  },
  plait: {
    id: "plait",
    name: "Friday plait",
    many: "plaits",
    price: 480,
    grams: 450,
    allergens: ["Wheat", "egg", "sesame"],
    out: 420,
    w: 214,
    h: 100,
  },
  roll: {
    id: "roll",
    name: "Seeded roll",
    many: "seeded rolls",
    price: 110,
    grams: 90,
    allergens: ["Wheat", "sesame"],
    out: 420,
    w: 104,
    h: 70,
  },
  croissant: {
    id: "croissant",
    name: "Croissant",
    many: "croissants",
    price: 230,
    grams: 70,
    allergens: ["Wheat", "milk", "egg"],
    out: 390,
    w: 156,
    h: 92,
  },
  bun: {
    id: "bun",
    name: "Cinnamon bun",
    many: "cinnamon buns",
    price: 290,
    grams: 110,
    allergens: ["Wheat", "milk", "egg"],
    out: 450,
    w: 112,
    h: 102,
  },
  pretzel: {
    id: "pretzel",
    name: "Pretzel",
    many: "pretzels",
    price: 210,
    grams: 100,
    allergens: ["Wheat", "milk"],
    out: 495,
    w: 144,
    h: 114,
  },
  scone: {
    id: "scone",
    name: "Currant scone",
    many: "currant scones",
    price: 200,
    grams: 90,
    allergens: ["Wheat", "milk", "egg"],
    out: 600,
    w: 96,
    h: 82,
  },
  doughnut: {
    id: "doughnut",
    name: "Jam doughnut",
    many: "jam doughnuts",
    price: 220,
    grams: 85,
    allergens: ["Wheat", "milk", "egg"],
    out: 510,
    w: 112,
    h: 78,
  },
};

export type DayId = "tue" | "wed" | "thu" | "fri" | "sat";
export type Day = { id: DayId; name: string; before: string; special?: string; shelf: BreadId[] };

/** Nine places. The fourth and the ninth change with the day. */
const shelf = (fourth: BreadId, ninth: BreadId): BreadId[] => [
  "country",
  "tin",
  "baton",
  fourth,
  "roll",
  "croissant",
  "bun",
  "pretzel",
  ninth,
];

export const DAYS: Day[] = [
  { id: "tue", name: "Tuesday", before: "this", shelf: shelf("focaccia", "scone") },
  { id: "wed", name: "Wednesday", before: "Tuesday", shelf: shelf("focaccia", "scone") },
  {
    id: "thu",
    name: "Thursday",
    before: "Wednesday",
    special: "rye day",
    shelf: shelf("rye", "scone"),
  },
  {
    id: "fri",
    name: "Friday",
    before: "Thursday",
    special: "plait day",
    shelf: shelf("plait", "doughnut"),
  },
  { id: "sat", name: "Saturday", before: "Friday", shelf: shelf("focaccia", "doughnut") },
];

export const SHOPS = [
  { id: "row", name: "Cooper's Row", street: "14 Cooper's Row, by the old pump" },
  { id: "arcade", name: "Station Arcade", street: "Unit 3, Station Arcade, platform side" },
] as const;
export type ShopId = (typeof SHOPS)[number]["id"];

/** Every half hour from 7:00 to 11:30. */
export const SLOTS = Array.from({ length: 10 }, (_, i) => 420 + i * 30);

const PLACES = [3, 5, 0, 6, 2, 4, 6, 1, 5, 6, 4];

/** Places left at a time. Swap this for a call to your own till. */
export function placesLeft(day: DayId, shop: ShopId, slot: number) {
  const d = DAYS.findIndex((x) => x.id === day);
  return PLACES[((slot - 420) / 30 + d * 4 + (shop === "row" ? 0 : 5)) % PLACES.length];
}

/** Today's oven, Monday. The batons go in twice. */
export const OVEN: { at: number; id: BreadId; again?: boolean }[] = [
  ...(
    [
      "country",
      "tin",
      "baton",
      "croissant",
      "roll",
      "bun",
      "pretzel",
      "focaccia",
      "scone",
    ] as BreadId[]
  ).map((id) => ({ at: BREADS[id].out, id })),
  { at: 660, id: "baton", again: true },
];

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const clock = (min: number) =>
  `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
