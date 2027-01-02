// The sample family. Replace this file with your own data.

export type PersonId = "selma" | "arvid" | "pip";
export type Half = "morning" | "evening";

export type Person = {
  id: PersonId;
  name: string;
  teeth: 32 | 20;
  /** Dates as year-month-day. */
  last: { date: string; note: string };
  next: { date: string; time: string; who: string };
};

export const PEOPLE: Person[] = [
  {
    id: "selma",
    name: "Selma",
    teeth: 32,
    last: { date: "2025-11-11", note: "no holes" },
    next: { date: "2026-05-19", time: "10:40", who: "Dr. Ekdal" },
  },
  {
    id: "arvid",
    name: "Arvid",
    teeth: 32,
    last: { date: "2025-11-27", note: "one small filling" },
    next: { date: "2026-06-03", time: "8:20", who: "Dr. Ekdal" },
  },
  {
    id: "pip",
    name: "Pip",
    teeth: 20,
    last: { date: "2025-11-11", note: "one loose in front" },
    next: { date: "2026-05-19", time: "11:10", who: "Dr. Ekdal" },
  },
];

export const findPerson = (id: PersonId) => PEOPLE.find((one) => one.id === id) ?? PEOPLE[0];

/** It is Saturday evening in the sample. */
export const WEEK = [
  "2026-05-04",
  "2026-05-05",
  "2026-05-06",
  "2026-05-07",
  "2026-05-08",
  "2026-05-09",
  "2026-05-10",
];
export const TODAY = 5;

export type Marks = Record<PersonId, Record<Half, boolean[]>>;

const days = (line: string) => [...line].map((one) => one === "x");

/** One letter a day, Monday first. */
export const MARKS: Marks = {
  selma: { morning: days("xxxxxx-"), evening: days("xx-xx--") },
  arvid: { morning: days("x-xxxx-"), evening: days("xxxxxx-") },
  pip: { morning: days("xxxx-x-"), evening: days("xxxxx--") },
};

export const countFor = (marks: Marks, id: PersonId) =>
  [...marks[id].morning, ...marks[id].evening].filter(Boolean).length;

/** Seconds brushed this evening. 120 is done. */
export const BRUSHED: Record<PersonId, number> = { selma: 42, arvid: 120, pip: 0 };

export type Question = { id: number; who: PersonId; text: string; asked: boolean };

export const QUESTIONS: Question[] = [
  { id: 1, who: "selma", text: "Cold water stings, top right", asked: false },
  { id: 2, who: "selma", text: "Floss or small brushes?", asked: false },
  { id: 3, who: "arvid", text: "Does the filling sit too high?", asked: false },
  { id: 4, who: "arvid", text: "Do I need a night guard?", asked: false },
  { id: 5, who: "pip", text: "When does the loose one fall out?", asked: false },
  { id: 6, who: "pip", text: "How much toothpaste at five?", asked: false },
];

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Takes a date apart without the time zone of the phone getting in the way. */
export function readDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const at = Date.UTC(year, month - 1, day);
  return {
    day,
    month: MONTHS[month - 1],
    weekday: DAY_NAMES[new Date(at).getUTCDay()],
    fromToday: Math.round((at - Date.parse(`${WEEK[TODAY]}T00:00:00Z`)) / 86_400_000),
  };
}
