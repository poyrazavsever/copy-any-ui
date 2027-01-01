import { colors } from "./theme";

export type Spot = "summit" | "saddle" | "hut" | "middle" | "village" | "farm";
/** Where things are on the drawing, 390 wide, and how high above the sea. */
export const SPOTS: Record<Spot, { name: string; x: number; y: number; high: number }> = {
  summit: { name: "Summit", x: 214, y: 66, high: 2640 },
  saddle: { name: "Saddle", x: 306, y: 190, high: 2160 },
  hut: { name: "Falk hut", x: 96, y: 232, high: 1980 },
  middle: { name: "Middle", x: 206, y: 296, high: 1820 },
  village: { name: "Village", x: 150, y: 442, high: 1240 },
  farm: { name: "Birch farm", x: 322, y: 430, high: 1300 },
};

export type Grade = "blue" | "red" | "black";
export type Run = {
  number: number;
  name: string;
  grade: Grade;
  from: Spot;
  to: Spot;
  /** The bends between its two ends. */
  bends: [number, number][];
  km: number;
  minutes: number;
  /** Why it is closed today. */
  closed?: string;
};

export const RUNS: Run[] = [
  {
    number: 1,
    name: "Larch",
    grade: "blue",
    from: "summit",
    to: "saddle",
    bends: [
      [262, 100],
      [268, 146],
    ],
    km: 1.6,
    minutes: 5,
  },
  {
    number: 2,
    name: "Chimney",
    grade: "black",
    from: "summit",
    to: "hut",
    bends: [
      [200, 130],
      [164, 186],
    ],
    km: 1.1,
    minutes: 4,
    closed: "Too much wind",
  },
  {
    number: 3,
    name: "Old Way",
    grade: "blue",
    from: "saddle",
    to: "middle",
    bends: [
      [306, 240],
      [254, 256],
    ],
    km: 1.5,
    minutes: 5,
  },
  {
    number: 4,
    name: "Falk",
    grade: "red",
    from: "summit",
    to: "hut",
    bends: [
      [162, 104],
      [114, 164],
    ],
    km: 1.9,
    minutes: 6,
  },
  {
    number: 5,
    name: "Hut Path",
    grade: "blue",
    from: "hut",
    to: "middle",
    bends: [
      [86, 284],
      [136, 316],
    ],
    km: 1.2,
    minutes: 4,
  },
  {
    number: 6,
    name: "Home Run",
    grade: "blue",
    from: "middle",
    to: "village",
    bends: [
      [244, 344],
      [204, 400],
    ],
    km: 2.6,
    minutes: 9,
  },
  {
    number: 7,
    name: "Quarry",
    grade: "red",
    from: "saddle",
    to: "farm",
    bends: [
      [352, 254],
      [356, 350],
    ],
    km: 2.9,
    minutes: 9,
  },
  {
    number: 8,
    name: "Waterfall",
    grade: "black",
    from: "middle",
    to: "village",
    bends: [
      [136, 336],
      [110, 392],
    ],
    km: 1.4,
    minutes: 5,
    closed: "Not enough snow",
  },
];

/** `sign` is where on its wire the waiting time hangs, from 0 at the bottom to 1. */
export type Lift = {
  name: string;
  from: Spot;
  to: Spot;
  wait: number;
  ride: number;
  sign: number;
};
export const LIFTS: Lift[] = [
  { name: "Village gondola", from: "village", to: "middle", wait: 4, ride: 8, sign: 0.5 },
  { name: "Summit chair", from: "middle", to: "summit", wait: 12, ride: 10, sign: 0.34 },
  { name: "Farm chair", from: "farm", to: "saddle", wait: 2, ride: 9, sign: 0.42 },
  { name: "Hut lift", from: "middle", to: "hut", wait: 3, ride: 4, sign: 0.5 },
];

export const GRADE: Record<Grade, string> = {
  blue: colors.blue,
  red: colors.red,
  black: colors.black,
};
export const dropOf = (run: Run) => SPOTS[run.from].high - SPOTS[run.to].high;

/** Take the time and the place from the phone. All times are minutes after midnight. */
const at = (hour: number, minute: number) => hour * 60 + minute;
export const NOW = { mountain: "Skarvfell", clock: at(12, 18), cold: 6, spot: "summit" as Spot };
export const LAST = { lift: "Last chair to the summit", clock: at(15, 45), leave: at(15, 25) };

/** The day so far: every ride up and every way down, with the height at each moment. */
export const DAY: { at: number; high: number }[] = [
  { at: at(9, 10), high: 1240 },
  { at: at(9, 18), high: 1820 },
  { at: at(9, 28), high: 1820 },
  { at: at(9, 38), high: 2640 },
  { at: at(9, 42), high: 2640 },
  { at: at(9, 56), high: 1820 },
  { at: at(10, 6), high: 1820 },
  { at: at(10, 16), high: 2640 },
  { at: at(10, 20), high: 2640 },
  { at: at(10, 28), high: 1980 },
  { at: at(10, 40), high: 1980 },
  { at: at(10, 45), high: 1820 },
  { at: at(10, 55), high: 1820 },
  { at: at(11, 5), high: 2640 },
  { at: at(11, 9), high: 2640 },
  { at: at(11, 35), high: 1240 },
  { at: at(11, 48), high: 1240 },
  { at: at(11, 56), high: 1820 },
  { at: at(12, 6), high: 1820 },
  { at: at(12, 16), high: 2640 },
];

/** Ways down, as runs skied one after the other, and where they lie in DAY. */
export const DESCENTS = [
  { runs: [1, 3], from: 4, to: 5 },
  { runs: [4, 5], from: 8, to: 11 },
  { runs: [1, 3, 6], from: 14, to: 15 },
];

export const runsOf = (numbers: number[]) =>
  numbers.flatMap((number) => RUNS.find((run) => run.number === number) ?? []);
export const kmOf = (runs: Run[]) => runs.reduce((sum, run) => sum + run.km, 0);

export const clock = (minute: number) =>
  `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;
/** 2640 becomes "2,640". */
export const metres = (high: number) => String(high).replace(/(\d)(\d{3})$/, "$1,$2");
