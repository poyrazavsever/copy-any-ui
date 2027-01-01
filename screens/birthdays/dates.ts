/** Dates without clocks and time zones: a birthday is a day, not a moment. */
export type Day = { year: number; month: number; day: number };
/** In years without 29 February the day before or the day after. */
export type LeapRule = "before" | "after";

export const MONTHS = [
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
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const number = ({ year, month, day }: Day) => Date.UTC(year, month - 1, day) / 86_400_000;
export const isLeapYear = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
export const daysFrom = (from: Day, to: Day) => number(to) - number(from);
// 1 January 1970 was a Thursday.
export const weekday = (day: Day) => WEEKDAYS[(((number(day) + 4) % 7) + 7) % 7] ?? "";
export const dateText = (day: Day) => `${day.day} ${MONTHS[day.month - 1]}`;

export const bornOnLeapDay = (born: Day) => born.month === 2 && born.day === 29;

/** The day it is celebrated in this year. */
export function birthdayIn(year: number, born: Day, rule: LeapRule): Day {
  if (!bornOnLeapDay(born) || isLeapYear(year)) return { ...born, year };
  return rule === "before" ? { year, month: 2, day: 28 } : { year, month: 3, day: 1 };
}

/** The next one, today included, and how old it makes. */
export function nextBirthday(born: Day, today: Day, rule: LeapRule) {
  const here = birthdayIn(today.year, born, rule);
  const date = daysFrom(today, here) >= 0 ? here : birthdayIn(today.year + 1, born, rule);
  return { date, age: date.year - born.year, days: daysFrom(today, date) };
}

/** Where a day lies on the round year, in degrees from 1 January. */
export const angleOf = (day: Day) =>
  (daysFrom({ year: day.year, month: 1, day: 1 }, day) / (isLeapYear(day.year) ? 366 : 365)) * 360;
