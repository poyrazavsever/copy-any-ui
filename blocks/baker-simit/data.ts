export type Kind = "plain" | "cheese" | "olive" | "chocolate";

/** All money is in pence. `ten` is what ten of the same kind cost together. */
export const KINDS: { id: Kind; name: string; note: string; each: number; ten: number }[] = [
  { id: "plain", name: "Plain", note: "Grape molasses and sesame", each: 130, ten: 1100 },
  { id: "cheese", name: "Cheese", note: "Kashar melted on top", each: 190, ten: 1600 },
  { id: "olive", name: "Olive", note: "Black olives in the dough", each: 180, ten: 1500 },
  { id: "chocolate", name: "Chocolate", note: "Dark, with hazelnut", each: 200, ten: 1700 },
];

export const FULL = 10;
export const TEA = 120;
export const MAX_TEA = 20;
export const MAX_POLES = 9;
export const RIDE = 250;
export const RIDE_FREE_FROM = 2000;

export const STREETS = [
  { name: "Assize Row", at: "7:20" },
  { name: "Market Square", at: "7:30" },
  { name: "Weir Street", at: "7:40" },
  { name: "Station Approach", at: "7:50" },
  { name: "Hatters Yard", at: "8:05" },
  { name: "Lockside", at: "8:15" },
  { name: "Infirmary Road", at: "8:30" },
  { name: "Mill Rise offices", at: "8:45" },
];

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const short = (pence: number) => (pence % 100 ? pounds(pence) : `£${pence / 100}`);

/** Ten rings on the pole get the price per ten, whatever the mix. */
export function polePrice(rings: Kind[]) {
  const full = rings.length === FULL;
  return rings.reduce((sum, id) => {
    const kind = KINDS.find((k) => k.id === id);
    if (!kind) return sum;
    return sum + (full ? kind.ten / FULL : kind.each);
  }, 0);
}

export const BAKES = [
  { at: "5:40", what: "Plain, for the carts" },
  { at: "7:00", what: "All four kinds" },
  { at: "8:20", what: "Plain and cheese" },
  { at: "10:00", what: "Plain and olive" },
  { at: "12:00", what: "All four kinds" },
  { at: "14:30", what: "Plain and chocolate" },
  { at: "16:30", what: "Plain, the last tray" },
];

export const minutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const PLACES = {
  oven: { name: "The oven", x: 38, y: 64 },
  station: { name: "Station", x: 13, y: 40 },
  market: { name: "Market Square", x: 50, y: 40 },
  library: { name: "Library steps", x: 64, y: 82 },
  lock: { name: "Canal lock", x: 84, y: 62 },
  school: { name: "School gate", x: 30, y: 15 },
  hospital: { name: "Hospital", x: 80, y: 18 },
} as const;
export type Place = keyof typeof PLACES;

export const FIRST_HOUR = 7;
/** One place for each hour from 7:00; the last round starts at 17:00 and ends at 18:00. */
export const CARTS: { name: string; round: Place[] }[] = [
  {
    name: "Nurhan",
    round: [
      "station",
      "station",
      "station",
      "market",
      "market",
      "market",
      "oven",
      "library",
      "school",
      "school",
      "library",
    ],
  },
  {
    name: "Lorcan",
    round: [
      "hospital",
      "hospital",
      "hospital",
      "lock",
      "lock",
      "lock",
      "lock",
      "oven",
      "station",
      "station",
      "station",
    ],
  },
  {
    name: "Eluned",
    round: [
      "school",
      "school",
      "library",
      "library",
      "library",
      "oven",
      "market",
      "market",
      "market",
      "hospital",
      "hospital",
    ],
  },
];

export const BOXES = [
  { people: 2, price: 1900 },
  { people: 4, price: 3400 },
  { people: 6, price: 4900 },
];

export const ALLERGENS = ["Wheat", "Sesame", "Milk", "Soya", "Nuts"] as const;
export const CONTAINS: Record<Kind, (typeof ALLERGENS)[number][]> = {
  plain: ["Wheat", "Sesame"],
  cheese: ["Wheat", "Sesame", "Milk"],
  olive: ["Wheat", "Sesame"],
  chocolate: ["Wheat", "Sesame", "Milk", "Soya", "Nuts"],
};

export const TIERS = [
  { from: 30, label: "30 to 50 a day", price: 95 },
  { from: 60, label: "60 to 110 a day", price: 88 },
  { from: 120, label: "120 and more", price: 82 },
];
export const tierFor = (rings: number) => TIERS.findLast((t) => rings >= t.from) ?? TIERS[0];
