/** Every sum on the page comes from here. Money is in pence, distance in tenths of a mile. */

export type Category = "Travel" | "Meals" | "Supplies" | "Fuel";

export type Slip = {
  id: string;
  /** Day of October 2026. */
  day: number;
  shop: string;
  category: Category;
  pence: number;
  /** VAT rate in percent, already inside the amount. */
  rate: 0 | 20;
};

export const SLIPS: Slip[] = [
  { id: "a", day: 1, shop: "Market Hall Parking", category: "Travel", pence: 840, rate: 20 },
  { id: "b", day: 2, shop: "Bean & Ladle", category: "Meals", pence: 1260, rate: 20 },
  { id: "c", day: 6, shop: "Postbox Print", category: "Supplies", pence: 3120, rate: 20 },
  { id: "d", day: 7, shop: "Bean & Ladle", category: "Meals", pence: 980, rate: 20 },
  { id: "e", day: 9, shop: "Halden Line", category: "Travel", pence: 1800, rate: 0 },
  { id: "rail", day: 13, shop: "Halden Line", category: "Travel", pence: 6440, rate: 0 },
  { id: "dinner", day: 13, shop: "Copper Perch", category: "Meals", pence: 4680, rate: 20 },
  { id: "pens", day: 14, shop: "Fold & Fasten", category: "Supplies", pence: 4200, rate: 20 },
  { id: "f", day: 16, shop: "Postbox Print", category: "Supplies", pence: 2750, rate: 20 },
  { id: "g", day: 20, shop: "Tarnley Fuel", category: "Fuel", pence: 5400, rate: 20 },
  { id: "h", day: 21, shop: "Bean & Ladle", category: "Meals", pence: 1130, rate: 20 },
  { id: "i", day: 22, shop: "Halden Line", category: "Travel", pence: 3690, rate: 0 },
  { id: "taxi", day: 27, shop: "Tarnley Taxis", category: "Travel", pence: 1580, rate: 0 },
  { id: "j", day: 29, shop: "Tarnley Fuel", category: "Fuel", pence: 2210, rate: 20 },
  { id: "k", day: 30, shop: "Postbox Print", category: "Supplies", pence: 1920, rate: 20 },
];

/** The three on the table in the hero. */
export const TRIP = SLIPS.filter((x) => ["rail", "dinner", "pens"].includes(x.id));

export const DINNER_LIMIT = 3500;

export const vatOf = (x: Slip) => Math.round((x.pence * x.rate) / (100 + x.rate));

export const add = (list: number[]) => list.reduce((a, b) => a + b, 0);

export const pounds = (pence: number) =>
  `£${Math.floor(pence / 100).toLocaleString("en-GB")}.${String(pence % 100).padStart(2, "0")}`;

/** 1 October 2026 is a Thursday. */
const DAYS = ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"];
export const weekday = (day: number) => DAYS[(day + 1) % 7] as string;

export const PRICE_PER_PERSON = 400;

/* Mileage: six made-up places and the roads between them. */

export type Place = { id: string; name: string; x: number; y: number };

export const PLACES: Place[] = [
  { id: "O", name: "Orrisby", x: 90, y: 330 },
  { id: "S", name: "Stennick", x: 270, y: 130 },
  { id: "F", name: "Fallowby", x: 330, y: 400 },
  { id: "B", name: "Brackholt", x: 520, y: 235 },
  { id: "T", name: "Tarnley", x: 700, y: 90 },
  { id: "H", name: "Hexwater", x: 690, y: 400 },
];

export type Road = { a: string; b: string; tenths: number; d: string };

export const ROADS: Road[] = [
  { a: "O", b: "S", tenths: 122, d: "M90 330C110 230 190 210 270 130" },
  { a: "O", b: "F", tenths: 118, d: "M90 330C170 410 250 360 330 400" },
  { a: "S", b: "F", tenths: 114, d: "M270 130C340 220 270 310 330 400" },
  { a: "S", b: "B", tenths: 127, d: "M270 130C360 110 430 190 520 235" },
  { a: "F", b: "B", tenths: 112, d: "M330 400C420 390 430 280 520 235" },
  { a: "B", b: "T", tenths: 104, d: "M520 235C580 220 620 130 700 90" },
  { a: "B", b: "H", tenths: 109, d: "M520 235C600 270 610 360 690 400" },
  { a: "T", b: "H", tenths: 133, d: "M700 90C770 190 740 310 690 400" },
  { a: "F", b: "H", tenths: 171, d: "M330 400C450 480 580 450 690 400" },
];

/** Shortest way between two places: miles and the roads it takes, in order. */
export function way(from: string, to: string): { tenths: number; roads: Road[] } {
  const best = new Map<string, { tenths: number; roads: Road[] }>([
    [from, { tenths: 0, roads: [] }],
  ]);
  for (let round = 0; round < PLACES.length; round++) {
    for (const road of ROADS) {
      for (const [a, b] of [
        [road.a, road.b],
        [road.b, road.a],
      ] as const) {
        const here = best.get(a);
        if (!here) continue;
        const tenths = here.tenths + road.tenths;
        if (tenths < (best.get(b)?.tenths ?? Number.POSITIVE_INFINITY))
          best.set(b, { tenths, roads: [...here.roads, road] });
      }
    }
  }
  return best.get(to) ?? { tenths: 0, roads: [] };
}

/* Dinners of last month, by team. */

export const TEAMS = [
  {
    id: "sales",
    name: "Sales",
    limit: 35,
    dinners: [1850, 2200, 2480, 2840, 3100, 3360, 3820, 4680],
  },
  {
    id: "crew",
    name: "Site crew",
    limit: 25,
    dinners: [1120, 1350, 1480, 1680, 1990, 2150, 2300, 2740],
  },
  { id: "board", name: "Directors", limit: 60, dinners: [3400, 4150, 4800, 5260, 5700, 6650] },
];
