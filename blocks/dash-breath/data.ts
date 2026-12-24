export type Step = { say: string; secs: number; from: number; to: number };
export type Pattern = {
  id: "teal" | "olive" | "clay";
  name: string;
  good: string;
  steps: Step[];
  breaths: number;
  /** Points of stress a whole session takes away. */
  ease: number;
  /** The light under the moon, as 0 to 1 colour. */
  glow: [number, number, number];
};

const inhale = (secs: number): Step => ({ say: "Breathe in", secs, from: 0, to: 1 });
const full = (secs: number): Step => ({ say: "Hold", secs, from: 1, to: 1 });
const exhale = (secs: number): Step => ({ say: "Breathe out", secs, from: 1, to: 0 });
const empty = (secs: number): Step => ({ say: "Rest", secs, from: 0, to: 0 });

export const patterns: Pattern[] = [
  {
    id: "teal",
    name: "Square",
    good: "Before a hard meeting",
    steps: [inhale(4), full(4), exhale(4), empty(4)],
    breaths: 10,
    ease: 13,
    glow: [0.36, 0.78, 0.74],
  },
  {
    id: "olive",
    name: "Long exhale",
    good: "When sleep won’t come",
    steps: [inhale(4), full(7), exhale(8)],
    breaths: 8,
    ease: 17,
    glow: [0.7, 0.77, 0.38],
  },
  {
    id: "clay",
    name: "Slow waves",
    good: "Any time at all",
    steps: [inhale(5), exhale(5)],
    breaths: 15,
    ease: 15,
    glow: [0.96, 0.52, 0.36],
  },
];

export const cycle = (p: Pattern) => p.steps.reduce((n, step) => n + step.secs, 0);
export const length = (p: Pattern) => cycle(p) * p.breaths;
export const clock = (secs: number) =>
  `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;

/** How full the lungs are, 0 to 1, and which step that is. */
export function breathAt(p: Pattern, time: number) {
  let t = time % cycle(p);
  for (const step of p.steps) {
    if (t < step.secs) {
      const part = (1 - Math.cos((t / step.secs) * Math.PI)) / 2;
      return { step, level: step.from + (step.to - step.from) * part, left: step.secs - t };
    }
    t -= step.secs;
  }
  return { step: p.steps[0], level: 0, left: p.steps[0].secs };
}

export type Day = {
  id: string;
  short: string;
  long: string;
  date: number;
  /** Stress on the hour, from `from` o'clock. */
  from: number;
  stress: number[];
  heart: number;
  /** Minutes in deep, light and dream sleep. */
  sleep: [number, number, number];
  bed: string;
};

export const days: Day[] = [
  {
    id: "mon",
    short: "Mon",
    long: "Monday",
    date: 8,
    from: 6,
    stress: [31, 38, 52, 61, 58, 47, 40, 49, 63, 66, 54, 42, 36, 30, 27, 24],
    heart: 66,
    sleep: [58, 236, 82],
    bed: "23:52",
  },
  {
    id: "tue",
    short: "Tue",
    long: "Tuesday",
    date: 9,
    from: 6,
    stress: [28, 33, 41, 46, 44, 39, 35, 42, 51, 48, 40, 34, 33, 28, 24, 22],
    heart: 63,
    sleep: [81, 251, 97],
    bed: "22:58",
  },
  {
    id: "wed",
    short: "Wed",
    long: "Wednesday",
    date: 10,
    from: 6,
    stress: [35, 44, 58, 70, 74, 62, 50, 57, 69, 60, 52, 47, 38, 35, 31, 28],
    heart: 69,
    sleep: [44, 219, 71],
    bed: "00:31",
  },
  {
    id: "thu",
    short: "Thu",
    long: "Thursday",
    date: 11,
    from: 6,
    stress: [27, 31, 39, 46],
    heart: 64,
    sleep: [76, 262, 94],
    bed: "22:44",
  },
];
export const later = [
  { short: "Fri", date: 12 },
  { short: "Sat", date: 13 },
  { short: "Sun", date: 14 },
];
export const TODAY = days.length - 1;
