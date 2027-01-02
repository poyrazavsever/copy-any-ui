export type ModeId = "easy" | "city" | "quick";
export type JobId = "tyres" | "brake" | "screws";
export type Mode = { id: ModeId; name: string; speed: number; full: number };
export type Job = { id: JobId; name: string; how: string; every: number; last: string };

/** Your scooter. Replace this with what yours reports. */
export const SCOOTER = {
  name: "Tindle 2",
  charge: 62,
  mode: "city" as ModeId,
  rider: 75,
  kilos: 17,
  folded: 49,
  pressure: { front: 2.8, rear: 3.0, wanted: 3.2 },
};

/** `full` is how many kilometres a full charge goes with a rider of 75 kg. */
export const MODES: Mode[] = [
  { id: "easy", name: "Easy", speed: 15, full: 40 },
  { id: "city", name: "City", speed: 20, full: 32 },
  { id: "quick", name: "Quick", speed: 25, full: 25 },
];

export const WEIGHT = { from: 45, to: 110, step: 5, usual: 75 };

/** A full charge in km. Every 5 kg above 75 takes one away, every 5 kg below gives one back. */
export function fullRange(mode: Mode, rider: number) {
  return mode.full - (rider - WEIGHT.usual) / WEIGHT.step;
}

/** What is left now, rounded down so it never promises too much. */
export function rangeLeft(mode: Mode, rider: number, charge: number) {
  return Math.floor((fullRange(mode, rider) * charge) / 100);
}

export const TODAY = "2026-05-14";

export const JOBS: Job[] = [
  { id: "tyres", name: "Tyres", how: "", every: 14, last: "2026-05-01" },
  {
    id: "screws",
    name: "Screws",
    how: "Stem, bar and both wheels. Snug, not forced.",
    every: 30,
    last: "2026-04-24",
  },
  {
    id: "brake",
    name: "Brake",
    how: "Squeeze the lever. It should bite halfway.",
    every: 90,
    last: "2026-03-12",
  },
];

const DAY = 86_400_000;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** When a job comes round again, as a time. A job ticked off counts from today. */
export function nextTime(job: Job, done: JobId[]) {
  return Date.parse(done.includes(job.id) ? TODAY : job.last) + job.every * DAY;
}

/** "Fri 15 May", the same words on every page. */
export function dayText(time: number) {
  const day = new Date(time);
  const words = [DAYS[day.getUTCDay()], day.getUTCDate(), MONTHS[day.getUTCMonth()]];
  // Hard spaces, so a date never breaks over two lines.
  return words.join("\u00a0");
}

/** The job that comes up first. */
export function nextJob(done: JobId[]) {
  return JOBS.reduce((a, b) => (nextTime(b, done) < nextTime(a, done) ? b : a));
}
