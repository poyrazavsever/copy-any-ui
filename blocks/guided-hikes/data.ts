/** Six walks. Distance, climb and hours are all worked out from the same points, so they always agree. */

export type Point = readonly [km: number, metres: number];
export type Outing = { date: string; taken: number };
export type Walk = {
  id: string;
  name: string;
  level: "easy" | "middle" | "hard";
  line: readonly Point[];
  euro: number;
  about: string;
  dates: Outing[];
};

export const GROUP = 12;
/** Four kilometres an hour, and one more hour for every 400 metres up. */
export const KM_AN_HOUR = 4;
export const CLIMB_AN_HOUR = 400;

export const WALKS: Walk[] = [
  {
    id: "lake",
    name: "Round the lake",
    level: "easy",
    line: [
      [0, 1560],
      [1.5, 1590],
      [3, 1570],
      [4.5, 1620],
      [6, 1565],
      [8, 1560],
    ],
    euro: 25,
    about: "Flat enough for grandparents and for anybody under ten.",
    dates: [
      { date: "Saturday 12 June", taken: 7 },
      { date: "Sunday 4 July", taken: 3 },
      { date: "Sunday 1 August", taken: 9 },
    ],
  },
  {
    id: "meadows",
    name: "The hay meadows",
    level: "easy",
    line: [
      [0, 1180],
      [2, 1320],
      [4, 1460],
      [6, 1400],
      [8, 1290],
      [9, 1180],
    ],
    euro: 30,
    about: "Best in June, before the grass is cut.",
    dates: [
      { date: "Sunday 13 June", taken: 10 },
      { date: "Sunday 20 June", taken: 4 },
      { date: "Saturday 3 July", taken: 2 },
    ],
  },
  {
    id: "mule",
    name: "The mule road",
    level: "middle",
    line: [
      [0, 1240],
      [3, 1480],
      [6, 1820],
      [9, 1610],
      [12, 1350],
    ],
    euro: 45,
    about: "One long pull to the pass, then downhill all afternoon.",
    dates: [
      { date: "Saturday 19 June", taken: 5 },
      { date: "Saturday 17 July", taken: 8 },
      { date: "Saturday 11 September", taken: 1 },
    ],
  },
  {
    id: "hut",
    name: "Up to the hut",
    level: "middle",
    line: [
      [0, 1560],
      [2, 1720],
      [4, 1980],
      [5, 2110],
      [6, 1980],
      [8, 1720],
      [10, 1560],
    ],
    euro: 45,
    about: "Soup at the top, and the same path home.",
    dates: [
      { date: "Sunday 27 June", taken: 11 },
      { date: "Sunday 18 July", taken: 6 },
      { date: "Sunday 29 August", taken: 4 },
    ],
  },
  {
    id: "ridge",
    name: "Serenna Ridge",
    level: "hard",
    line: [
      [0, 1560],
      [2, 1740],
      [4, 2060],
      [5.5, 2310],
      [7, 2240],
      [8.5, 2420],
      [10, 2280],
      [12, 1900],
      [14, 1560],
    ],
    euro: 65,
    about: "Three kilometres with sky on both sides.",
    dates: [
      { date: "Saturday 26 June", taken: 8 },
      { date: "Saturday 10 July", taken: 10 },
      { date: "Saturday 24 July", taken: 5 },
      { date: "Saturday 4 September", taken: 2 },
    ],
  },
  {
    id: "passes",
    name: "Three passes",
    level: "hard",
    line: [
      [0, 1240],
      [3, 1650],
      [5, 2080],
      [7, 1890],
      [9, 2210],
      [11, 2020],
      [13, 2290],
      [16, 1800],
      [19, 1240],
    ],
    euro: 95,
    about: "Head torches on the way out, dinner on the way back.",
    dates: [
      { date: "Saturday 31 July", taken: 9 },
      { date: "Saturday 14 August", taken: 6 },
    ],
  },
];

export const RIDGE = WALKS[4];

export const length = (w: Walk) => w.line[w.line.length - 1][0];
export const climb = (w: Walk) =>
  w.line.reduce((sum, [, m], i) => sum + (i ? Math.max(0, m - w.line[i - 1][1]) : 0), 0);
export const top = (w: Walk) => Math.max(...w.line.map(([, m]) => m));
/** Walking time in hours, without breaks. */
export const hours = (w: Walk) => length(w) / KM_AN_HOUR + climb(w) / CLIMB_AN_HOUR;
export const roughHours = (w: Walk) => Math.round(hours(w) * 2) / 2;
/** Metres up in the steepest hundred. */
export const steepest = (w: Walk) =>
  Math.round(
    Math.max(...w.line.slice(1).map(([km, m], i) => (m - w.line[i][1]) / (km - w.line[i][0]) / 10)),
  );

/** Height at a distance: a smooth line that never rises above or falls below its points. */
export function heightAt(line: readonly Point[], km: number) {
  const n = line.length;
  const slope = (i: number) => (line[i + 1][1] - line[i][1]) / (line[i + 1][0] - line[i][0]);
  const tangent = (i: number) => {
    if (i === 0) return slope(0);
    if (i === n - 1) return slope(n - 2);
    const [a, b] = [slope(i - 1), slope(i)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  let i = 0;
  while (i < n - 2 && km > line[i + 1][0]) i++;
  const h = line[i + 1][0] - line[i][0];
  const t = Math.min(1, Math.max(0, (km - line[i][0]) / h));
  return (
    (2 * t ** 3 - 3 * t ** 2 + 1) * line[i][1] +
    (t ** 3 - 2 * t ** 2 + t) * h * tangent(i) +
    (3 * t ** 2 - 2 * t ** 3) * line[i + 1][1] +
    (t ** 3 - t ** 2) * h * tangent(i + 1)
  );
}

/** The ridge day: breaks in minutes, and what you see from each stretch. */
export const START = 8 * 60;
export const BREAKS = [
  { km: 4, minutes: 10, name: "Spring, fill bottles" },
  { km: 8.5, minutes: 40, name: "Lunch on top" },
  { km: 12, minutes: 10, name: "Shoes off" },
] as const;

export function minutesAt(km: number) {
  const { line } = RIDGE;
  let minutes = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, from] = line[i - 1];
    const [b, to] = line[i];
    const part = Math.min(1, Math.max(0, (km - a) / (b - a)));
    minutes += part * 60 * ((b - a) / KM_AN_HOUR + Math.max(0, to - from) / CLIMB_AN_HOUR);
  }
  for (const stop of BREAKS) if (km > stop.km) minutes += stop.minutes;
  return minutes;
}

export function clock(km: number) {
  const all = START + Math.round(minutesAt(km) / 5) * 5;
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`;
}

export const VIEWS = [
  {
    to: 2,
    id: "lake",
    title: "The lake",
    text: "We start at the water, before the canoes are out.",
  },
  {
    to: 4,
    id: "trees",
    title: "The last trees",
    text: "The path gets narrow and the mist often hangs here until ten.",
  },
  {
    to: 7,
    id: "hut",
    title: "The hut, far below",
    text: "Look back once. That white roof is where the coffee was.",
  },
  {
    to: 10.5,
    id: "rock",
    title: "The grey wall",
    text: "All morning you looked up at it. Now it is level with your eyes.",
  },
  {
    to: 12.5,
    id: "hut",
    title: "Grass again",
    text: "Knees bent, short steps. The roof gets bigger.",
  },
  {
    to: 14,
    id: "lake",
    title: "Back at the water",
    text: "Most people go in up to the knees. Some go further.",
  },
] as const;

export type Item = { name: string; grams: number; must?: boolean };
export const PACK: Item[] = [
  { name: "Water, a litre and a half", grams: 1500, must: true },
  { name: "Lunch and something sweet", grams: 450, must: true },
  { name: "Rain jacket", grams: 380, must: true },
  { name: "Warm layer", grams: 340, must: true },
  { name: "Sun cream and hat", grams: 180, must: true },
  { name: "Walking poles", grams: 480 },
  { name: "Flask of tea", grams: 620 },
  { name: "Spare socks", grams: 70 },
  { name: "Something to sit on", grams: 60 },
  { name: "The good camera", grams: 850 },
];
/** The pack itself, empty. */
export const EMPTY_PACK = 900;
