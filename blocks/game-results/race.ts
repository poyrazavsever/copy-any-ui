/*
 * The race itself. Put your own drivers and lap times here: totals, order, gaps, best laps and the
 * whole replay are worked out from them.
 */
import { LAP_SHAPE } from "./track";

export interface Driver {
  id: string;
  name: string;
  initials: string;
  number: number;
  /** Two inks: the body and what is printed on it. */
  colour: string;
  ink: string;
  /** Lap times in thousandths of a second. */
  laps: number[];
  you?: boolean;
}

export const race = {
  name: "Teacup Hill",
  next: "Kettle Loop",
  rewards: [
    { name: "120 cogs", kind: "cog" },
    { name: "Brass key", kind: "key" },
    { name: "Cream paint", kind: "paint" },
  ] as const,
};

export const drivers: Driver[] = [
  {
    id: "bee",
    name: "Bee Larkin",
    initials: "BL",
    number: 12,
    colour: "#f8ead0",
    ink: "#d4202f",
    laps: [26910, 25340, 24870, 24610, 24910],
    you: true,
  },
  {
    id: "dot",
    name: "Dot Marlowe",
    initials: "DM",
    number: 7,
    colour: "#dc2333",
    ink: "#fff4dc",
    laps: [26480, 25120, 24980, 25060, 24790],
  },
  {
    id: "otto",
    name: "Otto Finch",
    initials: "OF",
    number: 3,
    colour: "#17683f",
    ink: "#fff4dc",
    laps: [26620, 25010, 25230, 25480, 25190],
  },
  {
    id: "ida",
    name: "Ida Quill",
    initials: "IQ",
    number: 21,
    colour: "#f5b321",
    ink: "#3b2408",
    laps: [27050, 25390, 25510, 25370, 25260],
  },
  {
    id: "sam",
    name: "Sam Thimble",
    initials: "ST",
    number: 9,
    colour: "#1f3f94",
    ink: "#fff4dc",
    laps: [26770, 25880, 25640, 25930, 25410],
  },
  {
    id: "nell",
    name: "Nell Harbour",
    initials: "NH",
    number: 16,
    colour: "#f07427",
    ink: "#33150a",
    laps: [27310, 25760, 25820, 25590, 25950],
  },
  {
    id: "gus",
    name: "Gus Pepper",
    initials: "GP",
    number: 5,
    colour: "#8a4fa8",
    ink: "#fff4dc",
    laps: [27140, 26210, 26040, 26380, 25870],
  },
  {
    id: "wim",
    name: "Wim Osier",
    initials: "WO",
    number: 30,
    colour: "#4a5560",
    ink: "#fff4dc",
    laps: [27620, 26450, 26190, 25980, 26730],
  },
];

export const LAPS = 5;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const total = (d: Driver) => sum(d.laps);
/** When a lap begins, counted from the start of the race. */
export const lapStart = (d: Driver, lap: number) => sum(d.laps.slice(0, lap));
export const best = (d: Driver) => Math.min(...d.laps);

/** The final order. */
export const order = [...drivers].sort((a, b) => total(a) - total(b));
export const END = total(order[order.length - 1]);
export const you = drivers.find((d) => d.you) ?? order[0];
export const place = order.indexOf(you);
export const bestLap = you.laps.indexOf(best(you));
export const fastest = Math.min(...drivers.map(best));

/** How far round the lap a car is after a part of its lap time. Corners take longer. */
export function along(part: number) {
  const t = Math.max(0, Math.min(1, part));
  let lo = 0;
  let hi = LAP_SHAPE.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (LAP_SHAPE[mid] <= t) lo = mid;
    else hi = mid;
  }
  const inside = (t - LAP_SHAPE[lo]) / (LAP_SHAPE[hi] - LAP_SHAPE[lo] || 1);
  return (lo + inside) / (LAP_SHAPE.length - 1);
}

const grid = new Map(drivers.map((d, i) => [d.id, i * 0.013]));

/** Laps driven after `ms`: 2.5 is half way round the third lap. */
export function driven(d: Driver, ms: number) {
  let left = Math.max(0, ms);
  for (let lap = 0; lap < d.laps.length; lap++) {
    if (left < d.laps[lap]) {
      const part = left / d.laps[lap];
      // They start one behind the other, and that fades out over the first lap.
      const behind = lap === 0 ? (grid.get(d.id) ?? 0) * (1 - part) ** 2 : 0;
      return lap + along(part) - behind;
    }
    left -= d.laps[lap];
  }
  // Past the flag they roll out and line up in the order they came home.
  const park = 0.19 - order.indexOf(d) * 0.026;
  return d.laps.length + park * (1 - Math.exp(-left / 1300));
}

/** When a car had driven this far. */
export function reached(d: Driver, distance: number) {
  let lo = 0;
  let hi = total(d);
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    if (driven(d, mid) < distance) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface Row {
  driver: Driver;
  far: number;
  /** Behind the first car, in thousandths. */
  gap: number;
  home: boolean;
}

/** The order and the gaps at one moment of the race. */
export function standing(ms: number): Row[] {
  const rows = drivers.map((driver) => ({
    driver,
    far: driven(driver, ms),
    gap: 0,
    home: ms >= total(driver),
  }));
  rows.sort((a, b) =>
    a.home && b.home ? total(a.driver) - total(b.driver) : a.home ? -1 : b.home ? 1 : b.far - a.far,
  );
  const first = rows[0];
  for (const r of rows.slice(1))
    r.gap = r.home
      ? total(r.driver) - total(first.driver)
      : Math.max(0, ms - reached(first.driver, r.far));
  return rows;
}

const two = (v: number) => String(v).padStart(2, "0");

/** 126640 becomes 2:06.640 */
export function clock(ms: number) {
  const v = Math.max(0, Math.round(ms));
  const m = Math.floor(v / 60000);
  const s = Math.floor(v / 1000) % 60;
  return `${m ? `${m}:${two(s)}` : s}.${String(v % 1000).padStart(3, "0")}`;
}
export const seconds = (ms: number, digits = 2) => (ms / 1000).toFixed(digits);
