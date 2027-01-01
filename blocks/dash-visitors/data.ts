export type SourceId = "search" | "links" | "letter" | "direct";
export type ViewId = "day" | "week" | "month";

export const sources: { id: SourceId; name: string }[] = [
  { id: "search", name: "Search" },
  { id: "links", name: "Links" },
  { id: "letter", name: "Newsletter" },
  { id: "direct", name: "Direct" },
];
export const views: { id: ViewId; name: string }[] = [
  { id: "day", name: "Day" },
  { id: "week", name: "Week" },
  { id: "month", name: "Month" },
];
export const pages = [
  "Pruning roses",
  "Opening times",
  "Seeds",
  "Workshops",
  "Delivery",
  "Apple trees",
  "About us",
];

/** 56 days are on file. The last one is today, Thursday 18 March, and it is five in the afternoon. */
const DAYS = 56;
export const HOUR = 17;

const bump = (h: number, at: number, wide: number) => Math.exp(-(((h - at) / wide) ** 2));
/** How each source spreads over the hours of a day. */
const shapes: ((h: number, day: number) => number)[] = [
  (h) => 3 + 34 * bump(h, 11, 3.4) + 30 * bump(h, 19.5, 2.8),
  (h) => 2 + 19 * bump(h, 13, 3.2) + 12 * bump(h, 21, 2),
  // The newsletter leaves on Thursday mornings at eight.
  (h, day) =>
    (weekday(day) === 3 ? 64 * bump(h, 8.6, 1.5) + 22 * bump(h, 12.3, 2.4) : 0) +
    2 * bump(h, 12, 5),
  (h) => 2 + 15 * bump(h, 9, 2.6) + 12 * bump(h, 16, 3.4),
];
/** 0 is Monday. */
const weekday = (day: number) => (((day - (DAYS - 1) + 3) % 7) + 7) % 7;
const busy = [0.86, 0.82, 0.9, 1, 1.02, 1.3, 1.16];

/** People who came in one hour, by source. Fixed numbers, a little uneven like real ones. */
const table: number[][][] = Array.from({ length: DAYS }, (_, day) =>
  Array.from({ length: 24 }, (_, h) =>
    shapes.map((shape, k) => {
      if (day === DAYS - 1 && h >= HOUR) return 0;
      const uneven =
        1 + 0.14 * Math.sin(day * 5.1 + h * 2.3 + k * 1.7) + 0.07 * Math.sin(h * 4.7 + k);
      const spring = 0.72 + 0.28 * (day / (DAYS - 1));
      return Math.round(shape(h + 0.5, day) * busy[weekday(day)] * spring * uneven);
    }),
  ),
);

/** What people from each source like to read: one row for each page. */
const likes = [
  [0.46, 0.3, 0.2, 0.05],
  [0.2, 0.08, 0.05, 0.5],
  [0.16, 0.14, 0.42, 0.2],
  [0.07, 0.24, 0.5, 0.12],
  [0.12, 0.04, 0.09, 0.22],
  [0.2, 0.34, 0.1, 0.03],
  [0.05, 0.17, 0.03, 0.1],
];
/** And when: mornings are for opening times, evenings for reading. */
const when = (page: number, h: number) =>
  page === 1
    ? 0.5 + 1.1 * bump(h, 9, 3)
    : page === 0 || page === 5
      ? 0.7 + 0.8 * bump(h, 19, 5)
      : page === 4
        ? 0.7 + 0.6 * bump(h, 14, 3)
        : 1;

type Cell = { day: number; h: number };
const hoursOf = (day: number): Cell[] => Array.from({ length: 24 }, (_, h) => ({ day, h }));

/** One place on the line: an hour or a day, with the same place in the time before. */
export type Point = { name: string; long: string; cells: Cell[]; before: Cell[]; open: boolean };
const dateOf = (day: number) => new Date(Date.UTC(2027, 2, 18 - (DAYS - 1 - day)));
const say = (day: number, form: Intl.DateTimeFormatOptions) =>
  dateOf(day).toLocaleDateString("en-GB", { ...form, timeZone: "UTC" });

const daysBack = (count: number): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const day = DAYS - count + i;
    const today = day === DAYS - 1;
    // Today is only compared with the hours that have passed.
    const before = hoursOf(day - count).filter((c) => !today || c.h < HOUR);
    return {
      name: count === 7 ? say(day, { weekday: "short" }) : say(day, { day: "numeric" }),
      long: today
        ? "today so far"
        : `on ${say(day, { weekday: "long", day: "numeric", month: "long" })}`,
      cells: hoursOf(day),
      before,
      open: true,
    };
  });

export const timelines: Record<ViewId, Point[]> = {
  day: Array.from({ length: 24 }, (_, h) => ({
    name: `${h}:00`,
    long: `between ${h}:00 and ${h + 1}:00`,
    cells: [{ day: DAYS - 1, h }],
    before: [{ day: DAYS - 8, h }],
    open: h < HOUR,
  })),
  week: daysBack(7),
  month: daysBack(28),
};
export const words: Record<ViewId, { whole: string; before: string; one: string; all: string }> = {
  day: { whole: "today so far", before: "last Thursday", one: "last Thursday", all: "Whole day" },
  week: {
    whole: "in the last seven days",
    before: "the week before",
    one: "a week before",
    all: "Whole week",
  },
  month: {
    whole: "in the last four weeks",
    before: "the four weeks before",
    one: "four weeks before",
    all: "Whole month",
  },
};

/** People by source in some hours. */
export const count = (cells: Cell[]): number[] =>
  sources.map((_, k) => cells.reduce((a, c) => a + table[c.day][c.h][k], 0));
export const only = (by: number[], source: SourceId | null) =>
  by.reduce((a, n, k) => a + (!source || sources[k].id === source ? n : 0), 0);

/** Readers of each page. One person can read several pages, so this is more than the visitors. */
export const readers = (cells: Cell[], source: SourceId | null): number[] =>
  pages.map((_, page) =>
    Math.round(
      cells.reduce(
        (a, c) =>
          a +
          table[c.day][c.h].reduce(
            (b, n, k) =>
              b + (!source || sources[k].id === source ? n * likes[page][k] * when(page, c.h) : 0),
            0,
          ),
        0,
      ),
    ),
  );

export const fmt = (n: number) => n.toLocaleString("en-GB");
