import { address, lengthOf, type Point, route } from "./town";

export type Stop = { id: string; node: string; where: string; boxes: number; promised: number };
export type Van = { id: string; driver: string; from: string; leaves: number; stops: Stop[] };

/** The clock counts in minutes of the day. */
export const START = 634;
export const END = 780;
/** From this many minutes on, a van counts as late. */
export const LATE = 5;
/** Town streets: how far a van gets in a minute, in map units. */
const PACE = 34;
/** Time at each door. */
const DOOR = 3;

export type Visit = Stop & { arrives: number; goes: number; way: Point[]; long: number };
/** The day of a van, worked out from its list of stops and the real length of the streets. */
export const dayOf = (van: Van): Visit[] => {
  let time = van.leaves;
  let at = van.from;
  return van.stops.map((stop) => {
    const way = route(at, stop.node);
    const long = lengthOf(way);
    const arrives = time + long / PACE;
    time = arrives + DOOR;
    at = stop.node;
    return { ...stop, arrives, goes: time, way, long };
  });
};

/** How a van is doing: its worst stop of those still to come. */
export const lateness = (day: Visit[], now: number) => {
  const ahead = day.filter((v) => v.arrives > now);
  return ahead.length ? Math.max(...ahead.map((v) => late(v))) : 0;
};
export const late = (v: Visit) => Math.round(v.arrives) - v.promised;
export const nextOf = (day: Visit[], now: number) => day.findIndex((v) => v.arrives > now);

/** Where a van is at a minute of the day, and which way it looks. */
export const whereIs = (van: Van, day: Visit[], now: number): { at: Point; angle: number } => {
  let before = van.leaves;
  for (const v of day) {
    if (now <= v.arrives || v === day[day.length - 1]) {
      const k = Math.min(1, Math.max(0, (now - before) / Math.max(0.01, v.arrives - before)));
      return along(v.way, k * v.long);
    }
    if (now < v.goes) return along(v.way, v.long);
    before = v.goes;
  }
  return { at: route(van.from, van.from)[0], angle: 0 };
};
const along = (way: Point[], far: number) => {
  let left = far;
  for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= long || i === way.length - 1) {
      const k = long ? Math.min(1, left / long) : 0;
      const at: Point = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      return { at, angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
    left -= long;
  }
  return { at: way[0], angle: 0 };
};

/** How many minutes each stop runs behind what was promised. The last number holds for the rest. */
type Line = [driver: string, from: string, leaves: number, slips: number[], stops: string];
const lines: Line[] = [
  ["Yusuf", "c", 612, [0, 1, 4, 8, 13, 17, 22], "1-0 2-11 3-0 4-11 4-10 3-11 2-10"],
  ["Bettina", "1-8", 622, [0, 0, -1, -2], "2-8 3-9 4-9 3-10 1-10 c"],
  ["Rui", "1-6", 618, [0, -1, -2], "2-7 3-8 4-8 4-7 3-7 2-9"],
  ["Saoirse", "c", 621, [1, 2], "1-6 2-6 3-6 4-6 3-7"],
  ["Pavlo", "4-6", 615, [-1, -3], "4-5 3-5 2-5 1-4 2-4"],
  ["Leila", "2-4", 612, [2, 4, 6, 9], "3-4 4-4 3-3 4-3 4-2 3-2"],
  ["Magnus", "4-0", 619, [1, 1, -1], "4-1 3-1 2-1 2-2 2-3"],
  ["Adaeze", "1-2", 620, [0, 0, -2], "2-1 2-0 3-0 3-11 1-0"],
  ["Gwen", "1-10", 623, [0, -1, -3], "c 1-8 2-10 2-11 1-0 1-2"],
];

const used = new Set<string>();
export const vans: Van[] = lines.map(([driver, from, leaves, slips, list]) => {
  const id = driver.toLowerCase();
  const stops: Stop[] = list.split(" ").map((node, i) => {
    let where = address(node);
    // A second door in the same place has the next number.
    while (used.has(where)) where = where.replace(/\d+$/, (n) => `${Number(n) + 2}`);
    used.add(where);
    return {
      id: `${id}-${i}`,
      node,
      where,
      boxes: 1 + ((i * 5 + driver.length * 3) % 6),
      promised: 0,
    };
  });
  const van = { id, driver, from, leaves, stops };
  // What the shops were told in the morning, before the day had its own ideas.
  const day = dayOf(van);
  for (const [i, s] of stops.entries())
    s.promised = Math.round(day[i].arrives) - slips[Math.min(i, slips.length - 1)];
  return van;
});

/** What it means to hand a stop over, for the best place in the other van's day. */
export type Offer = { van: Van; before: number; after: number };
export const give = (van: Van, stop: Stop, now: number): Offer => {
  const day = dayOf(van);
  const next = nextOf(day, now);
  const before = lateness(day, now);
  let best: Offer | null = null;
  for (let i = next + 1; i <= van.stops.length; i++) {
    const stops = [...van.stops.slice(0, i), stop, ...van.stops.slice(i)];
    const tried = { ...van, stops };
    const after = lateness(dayOf(tried), now);
    if (!best || after < best.after) best = { van: tried, before, after };
  }
  return best ?? { van, before, after: before };
};
export const without = (van: Van, stop: Stop): Van => ({
  ...van,
  stops: van.stops.filter((s) => s.id !== stop.id),
});

export const clock = (minute: number) => {
  const m = Math.floor(minute);
  return `${Math.floor(m / 60)}:${`${m % 60}`.padStart(2, "0")}`;
};
export const say = (minutes: number) =>
  minutes === 0 ? "On time" : `${Math.abs(minutes)} min ${minutes > 0 ? "late" : "early"}`;
