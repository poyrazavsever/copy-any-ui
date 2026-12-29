export const PHONE = "01632 960808";
export const PHONE_LINK = "tel:+441632960808";

/** An hour of a mechanic, and an hour on the rented bench with every tool on the wall. */
export const LABOUR = 64;
export const BENCH = 16;

export type JobId = "oil" | "tyres" | "chain" | "pads" | "valves" | "battery";

export type Job = {
  id: JobId;
  name: string;
  /** Miles between two of these jobs. */
  every: number;
  parts: number;
  /** Workshop hours. */
  hours: number;
  /** Hours to allow on the bench, or null when we do not hand the job over. */
  bench: number | null;
};

export const JOBS: Job[] = [
  { id: "oil", name: "Oil and filter", every: 6000, parts: 48, hours: 0.5, bench: 1 },
  { id: "pads", name: "Front brake pads", every: 12000, parts: 38, hours: 0.5, bench: 1 },
  { id: "chain", name: "Chain and sprockets", every: 12000, parts: 124, hours: 1.5, bench: 2.5 },
  { id: "valves", name: "Valve clearance", every: 12000, parts: 28, hours: 2.5, bench: 5 },
  { id: "tyres", name: "Both tyres", every: 8000, parts: 212, hours: 1, bench: null },
  { id: "battery", name: "Battery", every: 24000, parts: 74, hours: 0.25, bench: 0.5 },
];

export const DIAL_MAX = 48000;
export const MILES_MAX = 99999;

/** A job counts as due from 1,000 miles before its mark until 2,000 miles after it. */
const BEFORE = 1000;
const AFTER = 2000;

export const isDue = (job: Job, miles: number) => {
  const mark = Math.floor((miles + BEFORE) / job.every) * job.every;
  return mark > 0 && miles <= mark + AFTER;
};

export const dueAt = (miles: number) => JOBS.filter((job) => isDue(job, miles));

/** The nearest mark ahead, for the days when nothing is due. */
export const nextAfter = (miles: number) => {
  const marks = JOBS.map((job) => (Math.floor(miles / job.every) + 1) * job.every);
  const mark = Math.min(...marks);
  return { mark, jobs: JOBS.filter((_, i) => marks[i] === mark) };
};

export const priceOf = (job: Job) => job.parts + job.hours * LABOUR;
export const benchPrice = (job: Job) => (job.bench === null ? null : job.parts + job.bench * BENCH);

export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export const pounds = (n: number) =>
  `£${n.toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;

export const number = (n: number) => n.toLocaleString("en-GB");

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
export const word = (n: number) => WORDS[n];

export const hoursText = (h: number) => {
  if (h < 1) return `${h * 60} minutes`;
  return `${h} ${h === 1 ? "hour" : "hours"}`;
};

/** The van: the first five miles are in the base price. */
export const VAN_BASE = 20;
export const VAN_FREE = 5;
export const VAN_MILE = 2;
export const vanPrice = (miles: number) => VAN_BASE + Math.max(0, miles - VAN_FREE) * VAN_MILE;

export const VILLAGES = [
  { name: "Nether Hale", miles: 4 },
  { name: "Stanlow Cross", miles: 9 },
  { name: "Brimfold", miles: 15 },
  { name: "Carr End", miles: 22 },
  { name: "Wistow Moor", miles: 30 },
];

export const STORAGE = 42;

export type Day = { id: string; day: string; date: string; close: number; free: number[] };

export const TIMES = [8, 10.5, 13];

/** The first week of March 2027. */
export const DAYS: Day[] = [
  { id: "tue", day: "Tuesday", date: "2 March", close: 17.5, free: [13] },
  { id: "wed", day: "Wednesday", date: "3 March", close: 17.5, free: [8, 10.5, 13] },
  { id: "thu", day: "Thursday", date: "4 March", close: 17.5, free: [10.5] },
  { id: "fri", day: "Friday", date: "5 March", close: 17.5, free: [8, 13] },
  { id: "sat", day: "Saturday", date: "6 March", close: 13, free: [8] },
];

export const clock = (t: number) =>
  `${Math.floor(t)}:${String(Math.round((t % 1) * 60)).padStart(2, "0")}`;

/** Same day when the work fits before closing, otherwise the next day we are open. */
export const readyBy = (dayIndex: number, time: number, hours: number) => {
  const day = DAYS[dayIndex];
  if (time + hours <= day.close) return `${day.day} at ${clock(time + hours)}`;
  return `${DAYS[dayIndex + 1]?.day ?? "Tuesday 9 March"}, by closing time`;
};
