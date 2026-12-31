// The week, the teachers and the mats in one place.
export const MATS = 12;
export const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export type Day = (typeof days)[number];

export const levels = ["New to it", "Some practice", "Strong"] as const;
export type Level = (typeof levels)[number];

export type Kind = "Slow start" | "Steady flow" | "Strong flow" | "Long rest";
export const kinds: Record<
  Kind,
  { level: Level; minutes: number; effort: number; warm: number; text: string }
> = {
  "Slow start": {
    level: "New to it",
    minutes: 60,
    effort: 2,
    warm: 21,
    text: "Every position explained, most of them near the floor. Nobody watches you.",
  },
  "Steady flow": {
    level: "Some practice",
    minutes: 60,
    effort: 3,
    warm: 22,
    text: "One movement for each breath. You should know a downward dog when you hear one.",
  },
  "Strong flow": {
    level: "Strong",
    minutes: 75,
    effort: 5,
    warm: 24,
    text: "Quick, long holds, arms that shake. You will sweat by the tenth minute.",
  },
  "Long rest": {
    level: "New to it",
    minutes: 75,
    effort: 1,
    warm: 23,
    text: "Five positions, two blankets, hardly a word. Falling asleep is allowed.",
  },
};

export type Teacher = "Anouk" | "Elio" | "Mei-Lin";
export const teachers: Teacher[] = ["Anouk", "Elio", "Mei-Lin"];

export type Lesson = {
  id: string;
  day: Day;
  time: string;
  kind: Kind;
  by: Teacher;
  /** mats that are taken already, 1 to 12 */
  taken: number[];
};

export const lessons: Lesson[] = [
  {
    id: "mo7",
    day: "Monday",
    time: "7.00",
    kind: "Slow start",
    by: "Anouk",
    taken: [2, 3, 5, 6, 9, 10, 12],
  },
  {
    id: "mo18",
    day: "Monday",
    time: "18.30",
    kind: "Strong flow",
    by: "Elio",
    taken: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11],
  },
  {
    id: "tu12",
    day: "Tuesday",
    time: "12.15",
    kind: "Steady flow",
    by: "Mei-Lin",
    taken: [1, 6, 7, 11],
  },
  {
    id: "tu19",
    day: "Tuesday",
    time: "19.45",
    kind: "Long rest",
    by: "Anouk",
    taken: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: "we7",
    day: "Wednesday",
    time: "7.00",
    kind: "Steady flow",
    by: "Elio",
    taken: [2, 3, 6, 8, 10],
  },
  {
    id: "we18",
    day: "Wednesday",
    time: "18.30",
    kind: "Slow start",
    by: "Mei-Lin",
    taken: [1, 2, 4, 5, 6, 7, 11, 12],
  },
  { id: "th12", day: "Thursday", time: "12.15", kind: "Slow start", by: "Anouk", taken: [4, 9] },
  {
    id: "th18",
    day: "Thursday",
    time: "18.30",
    kind: "Steady flow",
    by: "Mei-Lin",
    taken: [1, 2, 3, 5, 6, 7, 8, 10, 12],
  },
  {
    id: "fr7",
    day: "Friday",
    time: "7.00",
    kind: "Strong flow",
    by: "Elio",
    taken: [2, 5, 6, 7, 10, 11],
  },
  {
    id: "fr17",
    day: "Friday",
    time: "17.30",
    kind: "Long rest",
    by: "Mei-Lin",
    taken: [1, 3, 5, 6, 8, 9, 12],
  },
  {
    id: "sa9",
    day: "Saturday",
    time: "9.30",
    kind: "Steady flow",
    by: "Anouk",
    taken: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12],
  },
  {
    id: "sa11",
    day: "Saturday",
    time: "11.00",
    kind: "Strong flow",
    by: "Elio",
    taken: [2, 3, 6, 7, 9],
  },
  {
    id: "su10",
    day: "Sunday",
    time: "10.00",
    kind: "Slow start",
    by: "Mei-Lin",
    taken: [1, 5, 6, 8],
  },
  {
    id: "su18",
    day: "Sunday",
    time: "18.00",
    kind: "Long rest",
    by: "Anouk",
    taken: [2, 3, 6, 7, 10, 11],
  },
];

export const free = (l: Lesson) => MATS - l.taken.length;
export const freeText = (n: number) =>
  n === 0 ? "Full" : n === 1 ? "1 mat free" : `${n} mats free`;
