/** Prices, dates and the sums made from them. Change the shop here. */

export const sizes = {
  S: { name: "small", stems: 7, price: 19 },
  M: { name: "medium", stems: 11, price: 28 },
  L: { name: "large", stems: 15, price: 37 },
} as const;
export type Size = keyof typeof sizes;

export const moods = ["Blush", "Sunny", "Dusk", "White"] as const;
export type Mood = (typeof moods)[number];

export const rhythms = [
  { every: 1, name: "Every Friday" },
  { every: 2, name: "Every other" },
  { every: 4, name: "Every fourth" },
];

/** The next eight Fridays of 2027. */
export const fridays = [
  { date: 7, month: "May" },
  { date: 14, month: "May" },
  { date: 21, month: "May" },
  { date: 28, month: "May" },
  { date: 4, month: "June" },
  { date: 11, month: "June" },
  { date: 18, month: "June" },
  { date: 25, month: "June" },
];

export const days = [
  { shift: -1, name: "Thursday" },
  { shift: 0, name: "Friday" },
  { shift: 1, name: "Saturday" },
];

/** A card written by hand. */
export const CARD = 2;

export type Week = { on?: boolean; shift: number; gift: boolean; to: string; words: string };
export const plainWeek: Week = { shift: 0, gift: false, to: "", words: "" };

export const isOn = (week: Week, index: number, every: number) => week.on ?? index % every === 0;

export const dayName = (shift: number) => days[shift + 1].name;

export const longDate = (index: number, shift: number) =>
  `${dayName(shift)} ${fridays[index].date + shift} ${fridays[index].month}`;

export const singles = [
  { id: "tulip", name: "Nine tulips", note: "They keep growing in the vase.", price: 13 },
  { id: "ranunculus", name: "Seven ranunculus", note: "Tight now, wide by Tuesday.", price: 17 },
  { id: "allium", name: "Five alliums", note: "Tall. Wants a heavy vase.", price: 16 },
  { id: "daisy", name: "Eleven ox-eye daisies", note: "For the kitchen table.", price: 12 },
] as const;
export type SingleId = (typeof singles)[number]["id"];
export type Extras = Record<SingleId, number>;
export const noExtras: Extras = { tulip: 0, ranunculus: 0, allium: 0, daisy: 0 };

export function addUp(size: Size, every: number, weeks: Week[], extras: Extras) {
  const on = weeks.map((w, i) => isOn(w, i, every));
  const bunches = on.filter(Boolean).length;
  const cards = weeks.filter((w, i) => on[i] && w.gift).length;
  const singlesCount = singles.reduce((n, x) => n + extras[x.id], 0);
  const singlesSum = singles.reduce((n, x) => n + extras[x.id] * x.price, 0);
  const first = on.indexOf(true);
  return {
    bunches,
    bunchSum: bunches * sizes[size].price,
    cards,
    cardSum: cards * CARD,
    singlesCount,
    singlesSum,
    total: bunches * sizes[size].price + cards * CARD + singlesSum,
    /** Loose bunches travel with the first delivery, or on the first Friday when there is none. */
    first: first < 0 ? longDate(0, 0) : longDate(first, weeks[first].shift),
  };
}

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** The Friday round. It runs at the same times on Thursday and Saturday. */
export const stops = [
  { name: "Cawsby centre", from: "7:15", to: "8:30" },
  { name: "Mill Quarter", from: "8:30", to: "9:15" },
  { name: "Nether Cawsby", from: "9:20", to: "9:50" },
  { name: "Dunsel", from: "10:00", to: "10:30" },
  { name: "Long Arrow", from: "10:40", to: "11:10" },
  { name: "Pinmoor", from: "11:20", to: "11:50" },
];
