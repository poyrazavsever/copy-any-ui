/** Everything the screen knows. Connect it to your own app by replacing `firstState`. */

export const HABITS = ["Walk", "Read", "Stretch", "Sleep"] as const;
/** Stitches a habit takes up in one row. */
export const PANEL = 10;
export const STITCHES = HABITS.length * PANEL;

export type Marks = readonly boolean[];
export type Day = { marks: Marks; note: string };
export type Action =
  | { type: "mark"; day: number; habit: number }
  | { type: "finish" }
  | { type: "note"; day: number; note: string }
  | { type: "undo" };

type Step = { type: "mark"; day: number; habit: number } | { type: "finish" };
/** One entry per day since 1 January. The last one is today and still open. */
export type Year = { days: readonly Day[]; past: readonly Step[] };

const NONE: Marks = HABITS.map(() => false);

/** 1 January 2027, a Friday. */
const START = Date.UTC(2027, 0, 1);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export function dateOf(day: number) {
  const d = new Date(START + day * 86_400_000);
  return {
    weekday: WEEKDAYS[d.getUTCDay()],
    /** Monday is 0. */
    inWeek: (d.getUTCDay() + 6) % 7,
    date: d.getUTCDate(),
    month: MONTHS[d.getUTCMonth()],
  };
}

export function reduce(year: Year, action: Action): Year {
  const { days, past } = year;
  const last = days.length - 1;
  switch (action.type) {
    case "mark":
      return {
        days: flip(days, action.day, action.habit),
        past: [...past, { type: "mark", day: action.day, habit: action.habit }],
      };
    case "finish":
      return { days: [...days, { marks: NONE, note: "" }], past: [...past, { type: "finish" }] };
    case "note":
      return {
        days: days.map((d, i) => (i === action.day ? { ...d, note: action.note } : d)),
        past,
      };
    case "undo": {
      const step = past[past.length - 1];
      if (!step) return year;
      return {
        days: step.type === "finish" ? days.slice(0, last) : flip(days, step.day, step.habit),
        past: past.slice(0, -1),
      };
    }
  }
}

function flip(days: readonly Day[], day: number, habit: number) {
  return days.map((d, i) =>
    i === day ? { ...d, marks: d.marks.map((m, h) => (h === habit ? !m : m)) } : d,
  );
}

export const RANGES = ["Week", "Month", "Year"] as const;
export type Range = (typeof RANGES)[number];

/** How many rows a range covers, counted back from today and today included. */
export function rowsIn(range: Range, today: number) {
  const d = dateOf(today);
  if (range === "Week") return Math.min(today + 1, d.inWeek + 1);
  if (range === "Month") return Math.min(today + 1, d.date);
  return today + 1;
}

export function kept(days: readonly Day[], habit: number, rows: number) {
  return days.slice(days.length - rows).filter((d) => d.marks[habit]).length;
}

/**
 * Days running with at least one habit kept. Today only adds to the run: a day that is not over
 * cannot break it.
 */
export function runs(days: readonly Day[]) {
  let now = 0;
  let best = 0;
  days.forEach((d, i) => {
    if (d.marks.some(Boolean)) now += 1;
    else if (i < days.length - 1) now = 0;
    best = Math.max(best, now);
  });
  return { now, best };
}

export const list = (marks: Marks) => {
  const names = HABITS.filter((_, h) => marks[h]);
  if (!names.length) return "a plain row";
  const [first, ...rest] = names.map((n, i) => (i ? n.toLowerCase() : n));
  const end = rest.pop();
  return end ? `${[first, ...rest].join(", ")} and ${end}` : first;
};

/** The first ten weeks, x for kept. */
const KEPT = [
  "xxxxxxxxxxxxxxxx...xxxxxxxxxxxxxxxxx......xxxxxxxxxxxx.xxxxxxxxxxxxxxx",
  "xxxxxxxxxx..x.xx....xxxxxxxxxxxx....xx....x.x...xxx.xxx..xxxxxx..x.xxx",
  "xxxx.xx.....xxx.........xx................xxxx...xxxx.xxxxxxxxx.xxxxxx",
  "..x.xxxxx..xxxxxx...xxxxxxxxxx.xxx.xxxx...xxxxxxxxxxx..xxxxxxxxxxxxxxx",
];
const NOTES: Record<number, string> = {
  18: "Travelling all day.",
  40: "Still in bed with a cold.",
  59: "Took the long way home, along the canal.",
  63: "Finished the book on tides.",
  69: "Rain, so twice round the park and in.",
};

export const firstState: Year = {
  days: [
    ...Array.from({ length: KEPT[0].length }, (_, day) => ({
      marks: KEPT.map((line) => line[day] === "x"),
      note: NOTES[day] ?? "",
    })),
    { marks: [true, false, false, false], note: "" },
  ],
  past: [],
};
