/** Everything the page sells and says in numbers. Litres are in halves, prices in whole pounds. */

export type ClothId = "ochre" | "moss" | "brick";
export type SizeId = "S" | "M" | "L";

export const CLOTHS: { id: ClothId; name: string }[] = [
  { id: "ochre", name: "Ochre" },
  { id: "moss", name: "Moss" },
  { id: "brick", name: "Brick" },
];

export const BAG_PRICE = 168;
export const CAPACITY = 32;
export const DELIVERY = 4;
export const FREE_FROM = 50;

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const litres = (n: number) => (n === 1 ? "1 litre" : `${n} litres`);

export type Kind = "roll" | "fold" | "sack" | "box" | "pouch";
export type Trip = "day" | "weekend" | "week";

export type Thing = {
  id: string;
  name: string;
  litres: number;
  kind: Kind;
  /** One of the packing colours in the style sheet. */
  tint: "navy" | "sky" | "oat" | "pine" | "rose" | "steel";
  /** The shortest trip that needs it; without one it is an extra. */
  from?: Trip;
};

/** In packing order: what comes first lies at the bottom. */
export const THINGS: Thing[] = [
  { id: "sleeping", name: "Sleeping bag", litres: 7, kind: "roll", tint: "navy", from: "weekend" },
  { id: "tent", name: "Small tent", litres: 5.5, kind: "sack", tint: "pine", from: "week" },
  {
    id: "clothes",
    name: "Clothes for two days",
    litres: 4,
    kind: "fold",
    tint: "sky",
    from: "weekend",
  },
  { id: "shoes", name: "Camp shoes", litres: 2.5, kind: "sack", tint: "rose", from: "week" },
  { id: "stove", name: "Stove and pot", litres: 2.5, kind: "box", tint: "steel", from: "weekend" },
  { id: "food", name: "Bag of food", litres: 1.5, kind: "sack", tint: "oat", from: "week" },
  { id: "wash", name: "Wash bag", litres: 1.5, kind: "pouch", tint: "navy", from: "weekend" },
  { id: "jumper", name: "Warm jumper", litres: 2.5, kind: "fold", tint: "oat", from: "day" },
  { id: "jacket", name: "Rain jacket", litres: 1.5, kind: "roll", tint: "rose", from: "day" },
  { id: "tin", name: "Lunch tin", litres: 1.5, kind: "box", tint: "sky", from: "day" },
  { id: "flask", name: "Flask", litres: 1, kind: "box", tint: "pine", from: "day" },
  { id: "map", name: "Map and notebook", litres: 0.5, kind: "fold", tint: "steel", from: "day" },
  { id: "mug", name: "Mug", litres: 0.5, kind: "box", tint: "navy", from: "day" },
  { id: "camera", name: "Camera", litres: 2, kind: "pouch", tint: "steel" },
  { id: "pillow", name: "Pillow", litres: 2.5, kind: "fold", tint: "sky" },
  { id: "swim", name: "Swimming things", litres: 1, kind: "pouch", tint: "rose" },
];

export const TRIPS: { id: Trip; name: string }[] = [
  { id: "day", name: "A day" },
  { id: "weekend", name: "A weekend" },
  { id: "week", name: "A week" },
];

const ORDER: Trip[] = ["day", "weekend", "week"];

export const thingsFor = (trip: Trip) =>
  THINGS.filter((t) => t.from && ORDER.indexOf(t.from) <= ORDER.indexOf(trip)).map((t) => t.id);

export const sum = (ids: string[]) =>
  THINGS.reduce((n, t) => (ids.includes(t.id) ? n + t.litres : n), 0);

export type Place = { x: number; y: number; w: number; h: number };

/** Lays the things in full rows from the bottom up. Area is volume: a row's height is its litres. */
export function pack(ids: string[]): Record<string, Place> {
  const rows: Thing[][] = [];
  let row: Thing[] = [];
  const size = (r: Thing[]) => r.reduce((n, t) => n + t.litres, 0);
  for (const t of THINGS) {
    if (!ids.includes(t.id)) continue;
    row.push(t);
    if (size(row) >= 5) {
      rows.push(row);
      row = [];
    }
  }
  const last = rows.at(-1);
  if (row.length) {
    if (last && size(row) < 2) last.push(...row);
    else rows.push(row);
  }
  const places: Record<string, Place> = {};
  let floor = 100;
  for (const r of rows) {
    const total = size(r);
    const h = (total / CAPACITY) * 100;
    floor -= h;
    let x = 0;
    for (const t of r) {
      const w = (t.litres / total) * 100;
      places[t.id] = { x, y: floor, w, h };
      x += w;
    }
  }
  return places;
}

export const SIZES: { id: SizeId; from: number; to: number; fit: number }[] = [
  { id: "S", from: 40, to: 44, fit: 42 },
  { id: "M", from: 45, to: 49, fit: 47 },
  { id: "L", from: 50, to: 55, fit: 52 },
];

export const sizeFor = (cm: number): SizeId => (cm < 45 ? "S" : cm < 50 ? "M" : "L");

export type PartId = "roll" | "buckle" | "zip" | "straps" | "belt" | "base";

export const PARTS: { id: PartId; name: string; price: number; how: string }[] = [
  {
    id: "roll",
    name: "Roll strip",
    price: 6,
    how: "Slides out of its hem. Two minutes, no tools.",
  },
  { id: "buckle", name: "Top buckle", price: 4, how: "Unthread the webbing, thread it back." },
  {
    id: "zip",
    name: "Pocket zip",
    price: 9,
    how: "A seam to unpick and sew. An hour, or any cobbler.",
  },
  { id: "straps", name: "Shoulder straps", price: 28, how: "A pair. Four screws hold them on." },
  { id: "belt", name: "Hip belt", price: 22, how: "Pulls out from behind the back pad." },
  {
    id: "base",
    name: "Base panel",
    price: 35,
    how: "Send us the bag. We sew it in and post it back.",
  },
];

/** Grams, size M. */
export const WEIGHTS = [
  { name: "Cloth", grams: 610 },
  { name: "Straps and belt", grams: 330 },
  { name: "Back frame", grams: 180 },
  { name: "Buckles and zip", grams: 120 },
];
export const TOTAL_GRAMS = WEIGHTS.reduce((n, w) => n + w.grams, 0);
