/** The whole plan in one place: change weeks or words here and dates, slider and drawing follow. */

export type Step = { id: string; name: string; weeks: number; text: string };

export const STEPS: Step[] = [
  {
    id: "plot",
    name: "We walk the plot",
    weeks: 3,
    text: "You call, we come and look. You settle the drawings with us, then we peg out the corners and pull a string between them.",
  },
  {
    id: "slab",
    name: "We pour the slab",
    weeks: 4,
    text: "The soil comes off, drains and pipes go in, and the concrete gets its time to harden.",
  },
  {
    id: "frame",
    name: "We raise the frame",
    weeks: 6,
    text: "Four walls are nailed together lying flat, then tipped up by hand. The rafters follow by crane.",
  },
  {
    id: "roof",
    name: "We close it up",
    weeks: 5,
    text: "Roof on, boards up, windows in. From here on the rain is somebody else's problem.",
  },
  {
    id: "keys",
    name: "You get the keys",
    weeks: 8,
    text: "Insulation, wiring, floors, paint and the deck outside. Then we turn on the lights and hand over.",
  },
];

/** The last week of each step, counted from the start: 3, 7, 13, 18, 26. */
export const ENDS = STEPS.map((_, i) => STEPS.slice(0, i + 1).reduce((sum, s) => sum + s.weeks, 0));
export const TOTAL = ENDS[ENDS.length - 1];

export const stepAt = (week: number) => {
  const i = ENDS.findIndex((end) => week <= end + 0.01);
  return i < 0 ? STEPS.length - 1 : i;
};

/** Start months on offer, as year and month (0 is January). */
export const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  year: 2027 + Math.floor((i + 2) / 12),
  month: (i + 2) % 12,
}));
export const FIRST_CHOICE = 1;

const DAY = 86_400_000;
const NAMES =
  "January February March April May June July August September October November December".split(
    " ",
  );

/** Work starts on the first Monday of the month. */
export const firstMonday = ({ year, month }: { year: number; month: number }) => {
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay();
  return Date.UTC(year, month, 1 + ((8 - first) % 7));
};

/** The Friday that closes the given week. */
export const fridayOf = (start: number, week: number) => start + (week * 7 - 3) * DAY;
export const mondayAfter = (start: number, week: number) => start + week * 7 * DAY;

export const monthName = ({ year, month }: { year: number; month: number }) =>
  `${NAMES[month]} ${year}`;

export const day = (time: number) => {
  const d = new Date(time);
  return `${d.getUTCDate()} ${NAMES[d.getUTCMonth()]}`;
};
export const dayAndYear = (time: number) => `${day(time)} ${new Date(time).getUTCFullYear()}`;

/** Where each month begins along the weeks, for the scale under the slider. */
export const monthMarks = (start: number) => {
  const d = new Date(start);
  const marks = [{ name: NAMES[d.getUTCMonth()].slice(0, 3), at: 0 }];
  for (let i = 1; i < 8; i++) {
    const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1);
    const at = (first - start) / (7 * DAY) / TOTAL;
    if (at < 0.95) marks.push({ name: NAMES[new Date(first).getUTCMonth()].slice(0, 3), at });
  }
  return marks;
};
