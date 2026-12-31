/** Sun, roof and money. Every number on the page comes from here, and all of it is an estimate. */

export type Roof = { area: number; facing: number; tilt: number; use: number; battery: boolean };
export const START: Roof = { area: 36, facing: 180, tilt: 35, use: 3500, battery: false };

export const PANEL_KW = 0.44;
export const SUN_HOURS = 950;
export const BUY = 0.27;
export const SELL = 0.12;
export const BATTERY = 3200;
export const price = (panels: number) => 2400 + 330 * panels;

export const DEPTH = 8;
const rad = Math.PI / 180;

/** The slope is as long as the tilt makes it, the house as wide as the area needs. */
export const layout = (area: number, tilt: number) => {
  const slope = DEPTH / 2 / Math.cos(tilt * rad);
  const length = area / slope;
  const rows = Math.max(1, Math.floor((slope - 0.45) / 1.75));
  const cols = Math.max(1, Math.floor((length - 0.4) / 1.13));
  return { slope, length, rows, cols, panels: rows * cols };
};

/** 1 is a roof to the south at 35 degrees. */
export const direction = (facing: number, tilt: number) =>
  1 -
  0.43 * (Math.sin(tilt * rad) / Math.sin(35 * rad)) * ((1 + Math.cos(facing * rad)) / 2) -
  0.0001 * (tilt - 35) ** 2;

export const estimate = (roof: Roof) => {
  const { panels } = layout(roof.area, roof.tilt);
  const kw = panels * PANEL_KW;
  const factor = direction(roof.facing, roof.tilt);
  const make = Math.round((kw * SUN_HOURS * factor) / 10) * 10;
  const reach = roof.battery ? 0.8 : 0.5;
  const home = Math.min(make, Math.round(roof.use * reach * (1 - Math.exp(-make / roof.use))));
  const saving = Math.round(home * BUY + (make - home) * SELL);
  const cost = price(panels) + (roof.battery ? BATTERY : 0);
  return { panels, kw, factor, make, home, share: home / make, saving, cost, years: cost / saving };
};

export type Vec = [number, number, number];

/** The sun over the south of England. Solar noon is a little after one in summer time. */
export const sunAt = (hour: number, declination: number, noon = 13.2) => {
  const lat = 50.7 * rad;
  const d = declination * rad;
  const h = (hour - noon) * 15 * rad;
  const alt = Math.asin(Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(h));
  const az = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(lat) - Math.tan(d) * Math.cos(lat));
  return { alt: alt / rad, az: az / rad + 180 };
};

/** The sun seen from the house: y looks out of the panels, x to their left, z up. */
export const sunVector = (alt: number, az: number, facing: number): Vec => {
  const d = (az - facing) * rad;
  const flat = Math.cos(alt * rad);
  return [-Math.sin(d) * flat, Math.cos(d) * flat, Math.sin(alt * rad)];
};

/** Power in kW on a clear day. */
export const power = (hour: number, declination: number, roof: Roof, kw: number, noon = 13.2) => {
  const { alt, az } = sunAt(hour, declination, noon);
  if (alt <= 0) return 0;
  const [, y, z] = sunVector(alt, az, roof.facing);
  const straight = y * Math.sin(roof.tilt * rad) + z * Math.cos(roof.tilt * rad);
  /* Zero when the sun is behind the roof, with a soft start instead of a corner. */
  const hit = (straight + Math.sqrt(straight ** 2 + 0.02)) / 2;
  const air = 1 - Math.exp(-alt / 12);
  return kw * (0.75 * hit * air + 0.07 * air);
};

export const MAY = 18.8;
export const DAWN = 5;
export const DUSK = 21.5;

export const SEASONS = [
  { id: "june", name: "June", declination: 23.4, noon: 13.2, weather: 0.58 },
  { id: "march", name: "March", declination: 0, noon: 12.3, weather: 0.48 },
  { id: "december", name: "December", declination: -23.4, noon: 12.2, weather: 0.36 },
] as const;

/** What a home uses in each hour of a day, as shares that add up to one. */
const HOURS = [2, 2, 2, 2, 2, 2, 4, 6, 6, 4, 3, 3, 5, 4, 3, 4, 5, 8, 9, 8, 6, 5, 3, 2];
const ALL = HOURS.reduce((a, b) => a + b, 0);

export const dayOf = (season: (typeof SEASONS)[number], roof: Roof, kw: number) => {
  const made = HOURS.map(
    (_, h) => power(h + 0.5, season.declination, roof, kw, season.noon) * season.weather,
  );
  const used = HOURS.map((share) => ((roof.use / 365) * share) / ALL);
  const both = made.map((m, h) => Math.min(m, used[h]));
  const sum = (list: number[]) => Math.round(list.reduce((a, b) => a + b, 0) * 10) / 10;
  return { made, used, both, sums: { made: sum(made), used: sum(used), both: sum(both) } };
};

export const number = (n: number) => Math.round(n).toLocaleString("en-GB");
export const clock = (hour: number) => {
  const minutes = Math.round((hour * 60) / 5) * 5;
  return `${Math.floor(minutes / 60)}.${String(minutes % 60).padStart(2, "0")}`;
};
const NAMES = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];
export const compass = (facing: number) => NAMES[Math.round(facing / 45) % 8];
