export const PET = {
  name: "Juno",
  about: "4 years old, 19 kilos",
  notes: [
    { name: "Food", text: "One cup, 7:00 and 18:00" },
    { name: "Walks", text: "Three a day, on the lead" },
    { name: "Scared of", text: "Thunder and skateboards" },
    { name: "Sleeps", text: "On the blue blanket" },
  ],
};

export const SITTER = {
  name: "Ana",
  /** In whole euros. */
  price: 28,
  place: "Two streets away",
  words: "I work from home, so Juno is never alone for long. We do a long walk before breakfast.",
  yes: "Yes, I would love to. Bring the blue blanket!",
};

export type Day = { name: string; date: number; free: boolean };
export const DAYS: Day[] = [
  { name: "Mon", date: 14, free: false },
  { name: "Tue", date: 15, free: false },
  { name: "Wed", date: 16, free: true },
  { name: "Thu", date: 17, free: true },
  { name: "Fri", date: 18, free: true },
  { name: "Sat", date: 19, free: false },
  { name: "Sun", date: 20, free: true },
];
/** Places in DAYS that are picked when the page opens. */
export const FIRST_DAYS = [3, 4];
export const FIRST_NOTE = "She is shy for the first ten minutes.";

export const dayWords = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

/** The walk. `at` is the share of the way, from 0 to 1. */
export type Stop = { time: string; name: string; at: number };
export const STOPS: Stop[] = [
  { time: "7:10", name: "Off we go", at: 0 },
  { time: "7:24", name: "By the pond", at: 0.48 },
  { time: "7:33", name: "Under the oak", at: 0.69 },
  { time: "7:52", name: "Home again", at: 1 },
];
export const WALK = "42 minutes, 2.6 kilometres";

export const WATER = "Pond";

/** The map is drawn on 360 by 320; the way starts and ends at the door. */
export const MAP = { width: 360, height: 320 };
export const HOME = { x: 52, y: 262 };
export const WAY: [number, number][] = [
  [52, 262],
  [52, 200],
  [52, 130],
  [66, 92],
  [112, 74],
  [180, 62],
  [252, 72],
  [306, 108],
  [312, 158],
  [270, 192],
  [214, 198],
  [172, 214],
  [150, 250],
  [120, 262],
  [88, 262],
  [52, 262],
];
