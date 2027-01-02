/** Sample data. Every week and day on the pages is counted from the due date and today. */
export const SAMPLE = {
  due: "2027-03-10",
  today: "2027-01-16",
  /** Minutes since midnight when the app opens: 20:04. It runs on from there. */
  now: 20 * 60 + 4,
  midwife: "020 7946 0123",
};

export type Visit = { date: string; time?: string; title: string; note: string };

export const VISITS: Visit[] = [
  {
    date: "2027-01-27",
    time: "10:20",
    title: "Midwife visit",
    note: "Blood pressure and your birth plan",
  },
  { date: "2027-01-30", time: "11:00", title: "Birth class", note: "Two hours, bring a cushion" },
  {
    date: "2027-02-10",
    time: "10:20",
    title: "Midwife visit",
    note: "How the baby is lying",
  },
  {
    date: "2027-02-24",
    time: "09:40",
    title: "Midwife visit",
    note: "Bring your questions",
  },
];

export type Item = { name: string; packed: boolean };

export const BAG: Item[] = [
  { name: "Maternity notes", packed: true },
  { name: "Two loose nightshirts", packed: true },
  { name: "Long phone cable", packed: true },
  { name: "Slippers", packed: false },
  { name: "Three vests, newborn size", packed: true },
  { name: "Nappies", packed: true },
  { name: "A warm blanket", packed: false },
  { name: "Car seat, fitted", packed: false },
];

/** One count: when it began and the minute of each movement, counted from the start. */
export type Count = { date: string; began: number; moves: number[] };
export type Past = { date: string; began: number; moves: number; minutes: number };

export const RUNNING: Count = {
  date: SAMPLE.today,
  began: 19 * 60 + 42,
  moves: [3, 7, 8, 13, 17, 20],
};

export const PAST: Past[] = [
  { date: "2027-01-15", began: 19 * 60 + 35, moves: 9, minutes: 30 },
  { date: "2027-01-14", began: 20 * 60 + 10, moves: 11, minutes: 34 },
  { date: "2027-01-13", began: 19 * 60 + 50, moves: 10, minutes: 28 },
];

const DAY = 86_400_000;
/** Forty weeks. */
export const FULL = 280;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  ["January", "February", "March", "April", "May", "June"],
  ["July", "August", "September", "October", "November", "December"],
].flat();

// Counted in UTC, so a change to summer time never adds or takes a day.
const stamp = (date: string) => Date.parse(`${date}T00:00:00Z`);
export const daysBetween = (from: string, to: string) =>
  Math.round((stamp(to) - stamp(from)) / DAY);
const addDays = (date: string, days: number) =>
  new Date(stamp(date) + days * DAY).toISOString().slice(0, 10);

/** Day of the pregnancy on a date, as whole weeks and days over. */
export function ageOn(date: string, due = SAMPLE.due) {
  const days = FULL - daysBetween(date, due);
  return { days, weeks: Math.floor(days / 7), over: ((days % 7) + 7) % 7 };
}

/** The first day of a week of the pregnancy. */
export const weekBegins = (week: number, due = SAMPLE.due) => addDays(due, week * 7 - FULL);

export function readDate(date: string) {
  const at = new Date(stamp(date));
  const weekday = DAYS[at.getUTCDay()] ?? "";
  const month = MONTHS[at.getUTCMonth()] ?? "";
  const day = at.getUTCDate();
  return { weekday, day, month, short: `${weekday.slice(0, 3)} ${day} ${month.slice(0, 3)}` };
}

export const plural = (count: number, one: string) => `${count} ${one}${count === 1 ? "" : "s"}`;

export const clock = (minutes: number) => {
  const at = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`;
};
