export type Paint = { name: string; token: string };

export const PAINTS: Paint[] = [
  { name: "signal red", token: "--page-accent" },
  { name: "graphite", token: "--page-graphite" },
  { name: "chalk", token: "--page-chalk" },
  { name: "harbour blue", token: "--page-harbour" },
];

export const PRICE = 2640;
export const LEASE_FEE = 120;
export const EXTRAS = [
  { id: "battery", name: "Second battery", price: 420 },
  { id: "bags", name: "Two rack bags", price: 60 },
] as const;

export const pounds = (v: number) =>
  `£${v.toLocaleString("en-GB", { minimumFractionDigits: v % 1 ? 2 : 0 })}`;

/** The range sum, as it is printed on the page. */
export const USABLE = 450;
export const ASSIST = [
  { name: "Low", wh: 4 },
  { name: "Middle", wh: 7 },
  { name: "High", wh: 10 },
  { name: "Full", wh: 13 },
];
export const HILLS = [
  { name: "Flat", wh: 0 },
  { name: "Rolling", wh: 2 },
  { name: "Hilly", wh: 5 },
];
export const loadWh = (kg: number) => (kg - 50) / 20;
export const perKm = (assist: number, hills: number, kg: number) =>
  ASSIST[assist].wh + HILLS[hills].wh + loadWh(kg);
export const rangeKm = (wh: number) => Math.floor(USABLE / wh);
/** Half the range, less a quarter because roads bend. */
export const reachKm = (range: number) => (range / 2) * 0.75;

/** Villages round the shop, in kilometres east and south of it. */
export const PLACES = [
  { name: "Ferry Ness", x: 5, y: -4 },
  { name: "Askley", x: -9, y: 6 },
  { name: "Low Garth", x: 6, y: 11 },
  { name: "Tarn End", x: -14, y: -11 },
  { name: "Brockhulme", x: 15, y: 19 },
  { name: "Whinfell Cross", x: -27, y: 14 },
  { name: "High Sallow", x: -17, y: -29 },
  { name: "Skerrow", x: 11, y: 37 },
].map((p) => ({ ...p, km: Math.round(Math.hypot(p.x, p.y)) }));
