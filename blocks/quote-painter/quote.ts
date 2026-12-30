export type Colour = "blue" | "yellow" | "chalk" | "putty" | "brick" | "bottle";
export type Condition = "good" | "marks" | "rough";

export type Room = {
  id: number;
  name: string;
  /** Metres. */
  length: number;
  width: number;
  height: number;
  doors: number;
  windows: number;
  walls: boolean;
  ceiling: boolean;
  coats: 1 | 2 | 3;
  condition: Condition;
  colour: Colour;
};

/** Every number the quote rests on. The page prints these, so change them here only. */
export const RULES = {
  /** m² taken off the walls for each opening */
  door: 1.6,
  window: 1.4,
  /** m² one litre covers, one coat */
  cover: 12,
  /** m² an hour, one coat */
  wallPace: 10,
  ceilingPace: 8,
  /** hours to sheet up and clear away, per room */
  setUp: 1.5,
  /** hours of filling and sanding per m² */
  prep: { good: 0.05, marks: 0.1, rough: 0.25 } as Record<Condition, number>,
  /** pounds */
  hour: 32,
  litre: 14,
  /** what the top of the range allows on top of the sum */
  spare: 0.15,
  day: 8,
};

export const COLOURS: { id: Colour; name: string; hex: string }[] = [
  { id: "blue", name: "Lido", hex: "#2331cf" },
  { id: "yellow", name: "Yolk", hex: "#ffc916" },
  { id: "chalk", name: "Chalk", hex: "#f8f7f2" },
  { id: "putty", name: "Putty", hex: "#c9bba4" },
  { id: "brick", name: "Brick", hex: "#cb4a30" },
  { id: "bottle", name: "Bottle", hex: "#1d6149" },
];

export const CONDITIONS: { id: Condition; name: string; hint: string }[] = [
  { id: "good", name: "Good", hint: "A light sand and a wipe." },
  { id: "marks", name: "Marked", hint: "Picture hooks, scuffs, a few hairline cracks." },
  { id: "rough", name: "Rough", hint: "Loose plaster, old damp or peeling paint." },
];

export const START: Room[] = [
  {
    id: 1,
    name: "Front room",
    length: 4.2,
    width: 3.6,
    height: 2.4,
    doors: 1,
    windows: 2,
    walls: true,
    ceiling: true,
    coats: 2,
    condition: "good",
    colour: "blue",
  },
  {
    id: 2,
    name: "Back bedroom",
    length: 3.4,
    width: 3,
    height: 2.4,
    doors: 1,
    windows: 1,
    walls: true,
    ceiling: false,
    coats: 2,
    condition: "marks",
    colour: "chalk",
  },
  {
    id: 3,
    name: "Hallway",
    length: 5.2,
    width: 1.2,
    height: 2.4,
    doors: 4,
    windows: 0,
    walls: true,
    ceiling: false,
    coats: 2,
    condition: "marks",
    colour: "yellow",
  },
];

/** Rounds up to the next half, forgiving the dust of floating point. */
const upToHalf = (n: number) => Math.ceil(n * 2 - 1e-6) / 2;

export function priceRoom(r: Room) {
  const gross = 2 * (r.length + r.width) * r.height;
  const walls = r.walls ? Math.max(0, gross - r.doors * RULES.door - r.windows * RULES.window) : 0;
  const ceiling = r.ceiling ? r.length * r.width : 0;
  const area = walls + ceiling;
  if (area === 0) return { area, litres: 0, hours: 0, labour: 0, paint: 0, total: 0 };
  const litres = upToHalf((area * r.coats) / RULES.cover);
  const hours = upToHalf(
    RULES.setUp +
      area * RULES.prep[r.condition] +
      (walls * r.coats) / RULES.wallPace +
      (ceiling * r.coats) / RULES.ceilingPace,
  );
  const labour = hours * RULES.hour;
  const paint = litres * RULES.litre;
  return { area, litres, hours, labour, paint, total: labour + paint };
}

const toTen = (n: number) => Math.round(n / 10) * 10;

export function priceJob(rooms: Room[]) {
  const lines = rooms.map((room) => ({ room, ...priceRoom(room) }));
  const add = (key: "area" | "litres" | "hours" | "labour" | "paint" | "total") =>
    lines.reduce((sum, line) => sum + line[key], 0);
  const total = add("total");
  const spare = Math.round(total * RULES.spare);
  return {
    lines,
    area: add("area"),
    litres: add("litres"),
    hours: add("hours"),
    labour: add("labour"),
    paint: add("paint"),
    total,
    spare,
    low: toTen(total),
    high: toTen(total + spare),
    days: Math.ceil(add("hours") / RULES.day),
  };
}

export const pounds = (n: number) => `£${String(n).replace(/\B(?=(\d{3})+$)/g, ",")}`;

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

/** "Two rooms and a hallway" */
export function describe(rooms: Room[]) {
  const halls = rooms.filter((r) => /\bhall/i.test(r.name)).length;
  const plain = rooms.length - halls;
  const count = (n: number, one: string) => `${WORDS[n] ?? n} ${one}${n === 1 ? "" : "s"}`;
  if (!halls) return count(plain, "room");
  if (!plain) return count(halls, "hallway");
  const tail = halls === 1 ? "a hallway" : count(halls, "hallway").toLowerCase();
  return `${count(plain, "room")} and ${tail}`;
}
