/** Tins, food and tastings: every price of the page lives here. */

/** The parts of the page that other parts lead to. */
export const places = { timer: "#timer", tins: "#tins" };

export type Size = 50 | 100;

export const tins: { tea: string; prices: Record<Size, number> }[] = [
  { tea: "sencha", prices: { 50: 9, 100: 16 } },
  { tea: "jasmine", prices: { 50: 8, 100: 14 } },
  { tea: "darjeeling", prices: { 50: 11, 100: 20 } },
  { tea: "wuyi", prices: { 50: 14, 100: 26 } },
  { tea: "assam", prices: { 50: 7, 100: 12 } },
  { tea: "rooibos", prices: { 50: 6, 100: 10 } },
];

export const cupsIn = (size: Size, grams: number) => Math.floor(size / grams);

export const POST = 3.5;
export const POST_FREE = 30;

export type Line = { tea: string; size: Size; count: number };
export const priceOf = (line: Line) =>
  (tins.find((t) => t.tea === line.tea)?.prices[line.size] ?? 0) * line.count;

export const sums = (lines: Line[]) => {
  const goods = lines.reduce((n, l) => n + priceOf(l), 0);
  const post = goods && goods < POST_FREE ? POST : 0;
  return { goods, post, total: goods + post };
};

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

export const tastings = [
  {
    id: "greens",
    name: "Greens before noon",
    time: "11:00",
    price: 18,
    text: "Gyokuro, Sencha and Longjing, each in its own water.",
    pours: ["gyokuro", "sencha", "longjing"],
  },
  {
    id: "one-leaf",
    name: "One leaf, five pours",
    time: "14:00",
    price: 22,
    text: "The same Tieguanyin again and again. The third is the best.",
    pours: ["tieguanyin"],
  },
  {
    id: "dark-end",
    name: "The dark end",
    time: "16:00",
    price: 24,
    text: "Wuyi Rock, Assam and Ripe Pu-erh, with a slice of the tart.",
    pours: ["wuyi", "assam", "pu-erh"],
  },
] as const;

export const SEATS = 8;
export const days = [
  { id: "6", short: "Thu", long: "Thursday 6 May" },
  { id: "7", short: "Fri", long: "Friday 7 May" },
  { id: "8", short: "Sat", long: "Saturday 8 May" },
  { id: "13", short: "Thu", long: "Thursday 13 May" },
  { id: "14", short: "Fri", long: "Friday 14 May" },
  { id: "15", short: "Sat", long: "Saturday 15 May" },
];

/** Seats that are gone already, for each day in the order of the tastings. */
export const gone: Record<string, number[][]> = {
  "6": [[2, 3], [], [5]],
  "7": [[1], [4, 5, 6], [2, 3, 7, 8]],
  "8": [
    [1, 2, 5, 6, 7],
    [3, 4, 7, 8],
    [1, 2, 3, 5, 6, 8],
  ],
  "13": [[], [6], [1, 2]],
  "14": [[7, 8], [2], [3, 4, 5]],
  "15": [
    [3, 4, 8],
    [1, 2, 5],
    [6, 7],
  ],
};

export const hours: { day: string; from: number; to: number }[] = [
  { day: "Monday", from: 0, to: 0 },
  { day: "Tuesday", from: 8, to: 18 },
  { day: "Wednesday", from: 8, to: 18 },
  { day: "Thursday", from: 8, to: 18 },
  { day: "Friday", from: 8, to: 20 },
  { day: "Saturday", from: 9, to: 20 },
  { day: "Sunday", from: 10, to: 17 },
];
