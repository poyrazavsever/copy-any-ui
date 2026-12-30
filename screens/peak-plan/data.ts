import type { ImageSource } from "expo-image";

export type Day = {
  title: string;
  text: string;
  /** The way of this day as [kilometre, metres above the sea]. The next day starts where it ends. */
  way: [number, number][];
};
export type Peak = {
  id: string;
  name: string;
  line: string;
  level: string;
  dates: string;
  euros: number;
  /** The mountain cut out from its sky, so the name can stand behind it. */
  ridge: ImageSource;
  days: Day[];
};

export const PEAKS: Peak[] = [
  {
    id: "arven",
    name: "Arven",
    line: "A long limestone ridge above a green lake.",
    level: "Hard",
    dates: "12 to 15 August",
    euros: 540,
    ridge: require("./pictures/tarn-ridge.webp"),
    days: [
      {
        title: "To the lake hut",
        text: "Forest first, then open grass. Swim before dinner.",
        way: [
          [0, 620],
          [3, 780],
          [6, 1240],
          [9, 1560],
        ],
      },
      {
        title: "Over the saddle",
        text: "Scree on the far side, so keep the poles out.",
        way: [
          [9, 1560],
          [12, 2080],
          [14, 1890],
          [16, 2210],
        ],
      },
      {
        title: "Summit day",
        text: "Start at four. The last hour is easy climbing on a rope.",
        way: [
          [16, 2210],
          [19.5, 2964],
          [23, 2210],
        ],
      },
      {
        title: "Back to the valley",
        text: "All the way down, with soup at the lake hut.",
        way: [
          [23, 2210],
          [28, 1310],
          [33, 620],
        ],
      },
    ],
  },
  {
    id: "skarn",
    name: "Skarn",
    line: "A round fell with a road you can see all day.",
    level: "Easy",
    dates: "21 to 22 August",
    euros: 190,
    ridge: require("./pictures/fells-ridge.webp"),
    days: [
      {
        title: "Up the old road",
        text: "A slow afternoon beside the stream to the bothy.",
        way: [
          [0, 180],
          [4, 420],
          [8, 610],
        ],
      },
      {
        title: "Top and home",
        text: "Steep heather to the top, then down the long back.",
        way: [
          [8, 610],
          [11, 1342],
          [15, 700],
          [19, 180],
        ],
      },
    ],
  },
];

/** 2964 becomes 2,964 */
export const metres = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const lengthOf = (day: Day) =>
  (day.way[day.way.length - 1]?.[0] ?? 0) - (day.way[0]?.[0] ?? 0);

export const climbOf = (day: Day) =>
  day.way.reduce((sum, [, high], i) => sum + Math.max(0, high - (day.way[i - 1]?.[1] ?? high)), 0);

/** The whole way as evenly spaced heights, ready to draw and to read off. */
export function profileOf(peak: Peak) {
  const way = peak.days.flatMap((day, index) => (index === 0 ? day.way : day.way.slice(1)));
  const total = way[way.length - 1]?.[0] ?? 1;
  // Whole steps for each kilometre, so every hut and summit is hit exactly.
  const steps = total * Math.max(1, Math.round(132 / total));
  const heights = Array.from({ length: steps + 1 }, (_, step) => {
    const km = (step / steps) * total;
    const next = Math.max(
      1,
      way.findIndex(([at]) => at >= km - 1e-6),
    );
    const [fromKm, from] = way[next - 1] ?? [0, 0];
    const [toKm, to] = way[next] ?? [1, 0];
    const part = (km - fromKm) / (toKm - fromKm);
    // Half straight, half eased: slopes stay slopes, but the corners are walked round.
    const eased = part * part * (3 - 2 * part);
    return Math.round(from + (to - from) * (part + eased) * 0.5);
  });
  // Where each day ends, as a part of the whole way.
  const ends = peak.days.map((day) => (day.way[day.way.length - 1]?.[0] ?? 0) / total);
  const top = Math.max(...way.map(([, high]) => high));
  const topAt = (way.find(([, high]) => high === top)?.[0] ?? 0) / total;
  return { heights, ends, total, top, topAt, steps };
}
