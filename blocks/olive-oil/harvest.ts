export const WEEKS = [
  {
    date: "12 October",
    oil: "#7f9a18",
    half: 24,
    pepper: 5,
    taste: "Cut grass, green tomato, artichoke",
    feel: "Bitter first, then a real kick in the throat.",
    olives: 9,
  },
  {
    date: "19 October",
    oil: "#94a31a",
    half: 22,
    pepper: 4,
    taste: "Tomato leaf, rocket, green almond",
    feel: "Still sharp, a little rounder at the end.",
    olives: 8,
  },
  {
    date: "26 October",
    oil: "#a8a91b",
    half: 20,
    pepper: 3,
    taste: "Fresh herbs, artichoke, apple skin",
    feel: "Bitter and mild in balance. Most people start here.",
    olives: 7.5,
  },
  {
    date: "2 November",
    oil: "#bcae1f",
    half: 18,
    pepper: 3,
    taste: "Green apple, almond, lettuce",
    feel: "Soft in the mouth, pepper only at the very end.",
    olives: 7,
  },
  {
    date: "9 November",
    oil: "#cfb026",
    half: 17,
    pepper: 2,
    taste: "Ripe apple, hazelnut",
    feel: "Round and gentle. Good where oil should not shout.",
    olives: 6,
  },
  {
    date: "16 November",
    oil: "#deb02f",
    half: 16,
    pepper: 1,
    taste: "Ripe olive, sweet almond, hay",
    feel: "Golden and mild, with hardly any bite.",
    olives: 5.5,
  },
] as const;

/* Heights follow the volume: the same bottle, drawn at the cube root of what it holds. */
export const SIZES = [
  { ml: 250, factor: 0.56, scale: 0.693, cm: 21.5 },
  { ml: 500, factor: 1, scale: 0.874, cm: 27 },
  { ml: 750, factor: 1.4, scale: 1, cm: 31 },
] as const;

export const BOXES = [
  { count: 3, off: 0 },
  { count: 6, off: 5 },
  { count: 12, off: 10 },
] as const;

export const DELIVERY = 9;
export const FREE_FROM = 100;

/* All sums in cents, so nothing is lost on the way. Bottle prices end on 0 or 50. */
export const bottle = (week: number, size: number) =>
  Math.round(WEEKS[week].half * SIZES[size].factor * 2) * 50;

export function order(week: number, size: number, box: number) {
  const { count, off } = BOXES[box];
  const each = bottle(week, size);
  const goods = each * count;
  const less = Math.round((goods * off) / 100);
  const delivery = goods - less >= FREE_FROM * 100 ? 0 : DELIVERY * 100;
  return { each, goods, less, delivery, total: goods - less + delivery };
}

export const euro = (cents: number) =>
  `€${Math.floor(cents / 100).toLocaleString("en-GB")}${cents % 100 ? `.${String(cents % 100).padStart(2, "0")}` : ""}`;
export const euroFull = (cents: number) =>
  `€${Math.floor(cents / 100).toLocaleString("en-GB")}.${String(cents % 100).padStart(2, "0")}`;
