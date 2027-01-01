/** Pieces, rooms, prices and the rules of loading. Plain data and functions, no React. */

/** The inside of one van, in tenths of a metre as it is drawn. It holds 18 cubic metres. */
export const VAN = { w: 42, h: 21, holds: 18, most: 2 };

export type Kind =
  | "sofa"
  | "armchair"
  | "table"
  | "chairs"
  | "double"
  | "single"
  | "wardrobe"
  | "chest"
  | "bookcase"
  | "desk"
  | "tv"
  | "fridge"
  | "washer"
  | "bike"
  | "boxes";

/** Width and height as drawn. `floor` pieces look for a place at the bottom first. */
export const PIECES: Record<Kind, { name: string; w: number; h: number; floor?: boolean }> = {
  boxes: { name: "Six boxes", w: 6, h: 3.5 },
  sofa: { name: "Sofa", w: 13, h: 5.5, floor: true },
  armchair: { name: "Armchair", w: 6, h: 6 },
  table: { name: "Table", w: 10.5, h: 5 },
  chairs: { name: "Four chairs", w: 4, h: 7.5 },
  double: { name: "Double bed", w: 13, h: 6, floor: true },
  single: { name: "Single bed", w: 12, h: 4 },
  wardrobe: { name: "Wardrobe", w: 6.5, h: 9.5, floor: true },
  chest: { name: "Chest of drawers", w: 5.5, h: 4 },
  bookcase: { name: "Bookcase", w: 3.5, h: 7 },
  desk: { name: "Desk", w: 8.5, h: 4.5 },
  tv: { name: "Television", w: 5, h: 3 },
  fridge: { name: "Fridge", w: 4, h: 8.5, floor: true },
  washer: { name: "Washing machine", w: 4, h: 4, floor: true },
  bike: { name: "Bicycle", w: 9, h: 5.5 },
};

export const KINDS = Object.keys(PIECES) as Kind[];

export const ROOMS: { id: string; name: string; has: Kind[] }[] = [
  { id: "bedroom", name: "Bedroom", has: ["double", "wardrobe", "chest", "boxes", "boxes"] },
  {
    id: "living",
    name: "Living room",
    has: ["sofa", "bookcase", "armchair", "tv", "boxes", "boxes"],
  },
  {
    id: "kitchen",
    name: "Kitchen",
    has: ["fridge", "washer", "table", "chairs", "boxes", "boxes"],
  },
  { id: "study", name: "Study", has: ["desk", "bookcase", "boxes", "boxes"] },
];

const AREA_OF_A_CUBIC_METRE = (VAN.w * VAN.h) / VAN.holds;

/** Cubic metres of one piece, to one decimal. */
export const volumeOf = (kind: Kind) =>
  Math.round((PIECES[kind].w * PIECES[kind].h * 10) / AREA_OF_A_CUBIC_METRE) / 10;

export type Item = { id: number; kind: Kind };

export type Placed = Item & { x: number; y: number };

export const volume = (items: Item[]) =>
  Math.round(items.reduce((sum, item) => sum + volumeOf(item.kind), 0) * 10) / 10;

const STEP = 0.5;
const COLUMNS = VAN.w / STEP;

/** Lowest sensible place for a piece on what is loaded already, from the cab backwards. */
function findPlace(tops: number[], kind: Kind) {
  const { w, h, floor } = PIECES[kind];
  const wide = w / STEP;
  let best: { at: number; top: number; score: number } | null = null;
  for (let at = COLUMNS - wide; at >= 0; at--) {
    const under = tops.slice(at, at + wide);
    const top = Math.max(...under);
    if (top + h > VAN.h) continue;
    const gap = under.reduce((sum, one) => sum + top - one, 0) * STEP;
    const score = top * (floor ? 3 : 1) + gap * 0.7 + (COLUMNS - at) * 0.02;
    if (!best || score < best.score) best = { at, top, score };
  }
  return best;
}

/** Loads the pieces in the order they came. A piece that fits nowhere opens the next van. */
export function load(items: Item[]): Placed[][] {
  const vans: { tops: number[]; placed: Placed[] }[] = [
    { tops: new Array(COLUMNS).fill(0), placed: [] },
  ];
  for (const item of items) {
    const { w, h } = PIECES[item.kind];
    for (let index = 0; ; index++) {
      vans[index] ??= { tops: new Array(COLUMNS).fill(0), placed: [] };
      const van = vans[index];
      const place = findPlace(van.tops, item.kind);
      if (!place) continue;
      van.tops.fill(place.top + h, place.at, place.at + w / STEP);
      van.placed.push({ ...item, x: place.at * STEP, y: VAN.h - place.top - h });
      break;
    }
  }
  return vans.map((van) => van.placed);
}

export type End = { place: string; floor: number; lift: boolean };

export type Day = { month: number; day: number };

export type Move = {
  from: End;
  to: End;
  miles: number;
  items: Item[];
  date: Day | null;
  time: "morning" | "afternoon";
  name: string;
  reach: string;
};

/* ---------- days: three months of one spring ---------- */

/** `starts` is the weekday of the first, Monday is 0. */
export const MONTHS = [
  { name: "April 2027", short: "April", days: 30, starts: 3, closed: [], full: [2, 9, 16, 24, 30] },
  { name: "May 2027", short: "May", days: 31, starts: 5, closed: [3, 31], full: [1, 7, 15, 28] },
  { name: "June 2027", short: "June", days: 30, starts: 1, closed: [], full: [4, 12, 25] },
];

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const weekday = ({ month, day }: Day) => (MONTHS[month].starts + day - 1) % 7;

export const dayName = (date: Day) =>
  `${WEEKDAYS[weekday(date)]} ${date.day} ${MONTHS[date.month].short}`;

export type DayKind = "closed" | "full" | "quiet" | "plain" | "busy";

export function dayKind(date: Day): DayKind {
  const month = MONTHS[date.month];
  const week = weekday(date);
  if (week === 6 || (month.closed as number[]).includes(date.day)) return "closed";
  if (month.full.includes(date.day)) return "full";
  if (week >= 4 || date.day > month.days - 2) return "busy";
  return week === 0 ? "plain" : "quiet";
}

/* ---------- the price ---------- */

export const PRICE = {
  start: 95,
  cubicMetre: 21,
  /** Under this many cubic metres the crew is done early. */
  small: { under: 6, less: 35 },
  secondVan: 140,
  floorPerCubicMetre: 2.4,
  liftPerCubicMetre: 1,
  mile: 1.6,
  busy: 0.12,
  quiet: -0.06,
};

export type Line = { id: string; text: string; pounds: number };

export function price(move: Move) {
  const cubic = volume(move.items);
  const vans = load(move.items).length;
  const lines: Line[] = [
    { id: "start", text: "A van, two people, blankets and straps", pounds: PRICE.start },
    {
      id: "load",
      text: `Loading and unloading ${cubic} m³`,
      pounds: Math.round(cubic * PRICE.cubicMetre),
    },
  ];
  if (cubic < PRICE.small.under)
    lines.push({ id: "small", text: "Small load, done early", pounds: -PRICE.small.less });
  if (vans > 1)
    lines.push({ id: "second", text: "Second van, two more people", pounds: PRICE.secondVan });
  for (const [id, where, end] of [
    ["from", "old", move.from],
    ["to", "new", move.to],
  ] as const) {
    if (end.floor === 0) continue;
    const floors = end.floor === 1 ? "one floor" : `${end.floor} floors`;
    lines.push({
      id,
      text: end.lift ? `Lift at the ${where} home` : `Stairs at the ${where} home, ${floors}`,
      pounds: Math.round(
        cubic * (end.lift ? PRICE.liftPerCubicMetre : PRICE.floorPerCubicMetre * end.floor),
      ),
    });
  }
  lines.push({
    id: "miles",
    text: `${move.miles} ${move.miles === 1 ? "mile" : "miles"}${vans > 1 ? ", two vans" : ""}`,
    pounds: Math.round(move.miles * PRICE.mile * vans),
  });
  const before = lines.reduce((sum, line) => sum + line.pounds, 0);
  const kind = move.date ? dayKind(move.date) : "plain";
  if (kind === "busy" || kind === "quiet")
    lines.push({
      id: "day",
      text: kind === "busy" ? "A day many people want" : "A quiet day",
      pounds: Math.round(before * PRICE[kind]),
    });
  const middle = lines.reduce((sum, line) => sum + line.pounds, 0);
  return {
    lines,
    middle,
    low: Math.floor((middle * 0.93) / 10) * 10,
    high: Math.ceil((middle * 1.1) / 10) * 10,
    vans,
    cubic,
  };
}

export const pounds = (value: number) =>
  `${value < 0 ? "−" : ""}£${Math.abs(value).toLocaleString("en-GB")}`;

const START_ROOMS = ["bedroom", "living", "kitchen"];

/** A one bedroom flat is in the van when the page opens, so nobody starts from nothing. */
export const START: Move = {
  from: { place: "", floor: 2, lift: false },
  to: { place: "", floor: 0, lift: false },
  miles: 12,
  items: START_ROOMS.flatMap((id) => ROOMS.find((room) => room.id === id)?.has ?? []).map(
    (kind, id) => ({ id, kind }),
  ),
  date: null,
  time: "morning",
  name: "",
  reach: "",
};
