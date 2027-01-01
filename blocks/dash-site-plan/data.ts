export type Trade = "ground" | "timber" | "shell" | "inside";

export type Job = {
  id: string;
  name: string;
  trade: Trade;
  /** Working weeks it takes when nothing stops it. */
  length: number;
  /** First week the crew can come, counted from 0. */
  notBefore: number;
  waitsFor: string[];
  /** Outdoor jobs stand still in a rain week. */
  outdoor: boolean;
};

export const TRADES: Record<Trade, string> = {
  ground: "Groundwork",
  timber: "Carpenters",
  shell: "Roof and windows",
  inside: "Inside trades",
};

/** Every job comes after the jobs it waits for, so one pass is enough to plan them. */
export const JOBS: Job[] = [
  {
    id: "dig",
    name: "Dig and drains",
    trade: "ground",
    length: 2,
    notBefore: 0,
    waitsFor: [],
    outdoor: true,
  },
  {
    id: "cut",
    name: "Cut the frame",
    trade: "timber",
    length: 3,
    notBefore: 1,
    waitsFor: [],
    outdoor: false,
  },
  {
    id: "base",
    name: "Foundations",
    trade: "ground",
    length: 3,
    notBefore: 0,
    waitsFor: ["dig"],
    outdoor: true,
  },
  {
    id: "lower",
    name: "Ground floor frame",
    trade: "timber",
    length: 3,
    notBefore: 0,
    waitsFor: ["base", "cut"],
    outdoor: true,
  },
  {
    id: "upper",
    name: "Upper floor frame",
    trade: "timber",
    length: 3,
    notBefore: 0,
    waitsFor: ["lower"],
    outdoor: true,
  },
  {
    id: "rafters",
    name: "Roof frame",
    trade: "timber",
    length: 2,
    notBefore: 0,
    waitsFor: ["upper"],
    outdoor: true,
  },
  {
    id: "windows",
    name: "Windows and doors",
    trade: "shell",
    length: 2,
    notBefore: 0,
    waitsFor: ["rafters"],
    outdoor: true,
  },
  {
    id: "roof",
    name: "Roof covering",
    trade: "shell",
    length: 3,
    notBefore: 0,
    waitsFor: ["rafters"],
    outdoor: true,
  },
  {
    id: "cladding",
    name: "Outside boards",
    trade: "timber",
    length: 4,
    notBefore: 0,
    waitsFor: ["windows"],
    outdoor: true,
  },
  {
    id: "power",
    name: "Electrics",
    trade: "inside",
    length: 3,
    notBefore: 0,
    waitsFor: ["roof"],
    outdoor: false,
  },
  {
    id: "water",
    name: "Water and heating",
    trade: "inside",
    length: 4,
    notBefore: 0,
    waitsFor: ["roof"],
    outdoor: false,
  },
  {
    id: "walls",
    name: "Insulation and plaster",
    trade: "inside",
    length: 4,
    notBefore: 0,
    waitsFor: ["windows", "power", "water"],
    outdoor: false,
  },
  {
    id: "kitchen",
    name: "Kitchen and bath",
    trade: "inside",
    length: 3,
    notBefore: 0,
    waitsFor: ["walls"],
    outdoor: false,
  },
  {
    id: "paint",
    name: "Paint and floors",
    trade: "inside",
    length: 3,
    notBefore: 0,
    waitsFor: ["kitchen"],
    outdoor: false,
  },
];

/** Weeks drawn on the chart. A change that would run past it is refused. */
export const WEEKS = 40;
export const PLANNED_WEEKS = 30;

const DAY = 86_400_000;
/** Monday of week one. */
const FIRST_MONDAY = Date.UTC(2027, 3, 12);

const format = (time: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(time);

/** Monday of a week counted from 0. */
export const monday = (week: number) => FIRST_MONDAY + week * 7 * DAY;

export const shortDay = (time: number) => format(time, { day: "numeric", month: "short" });

export const mondayOf = (week: number) => shortDay(monday(week));
/** Friday of the last week of a job that ends before week `end`. */
export const fridayBefore = (end: number) => shortDay(monday(end) - 3 * DAY);

/** Everybody moves in on the Saturday after the last job. */
export const moveIn = (finish: number) =>
  format(monday(finish) - 2 * DAY, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

/** First day of every month on the chart, as a place in weeks. */
export const MONTHS = Array.from({ length: 10 }, (_, i) => {
  const time = Date.UTC(2027, 3 + i, 1);
  return {
    name: format(time, { month: "short" }),
    at: Math.max(0, (time - FIRST_MONDAY) / (7 * DAY)),
  };
}).filter((m) => m.at < WEEKS - 1);
