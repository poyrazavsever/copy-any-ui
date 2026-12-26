/* Quarterday, small and complete: every example on the page is worked out by this file.
   A date is ten characters of text, "2027-02-28". No clocks, no time zones. */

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
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export type Unit = "week" | "month" | "quarter" | "year";
export type Step = { years?: number; months?: number; weeks?: number; days?: number };

const DAY = 86_400_000;
const pad = (n: number, long = 2) => String(n).padStart(long, "0");

export const isLeap = (year: number) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

const monthLength = (year: number, month: number) =>
  month === 2 ? (isLeap(year) ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;

export function isDate(text: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return false;
  const [year, month, day] = m.slice(1).map(Number);
  return month >= 1 && month <= 12 && day >= 1 && day <= monthLength(year, month);
}

function parts(date: string) {
  if (!isDate(date)) throw new RangeError(`"${date}" is not a date`);
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

export function fromParts(year: number, month: number, day: number) {
  const date = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  if (!isDate(date)) throw new RangeError(`"${date}" is not a date`);
  return date;
}

/** Days since the first of January 1970. */
function count(date: string) {
  const { year, month, day } = parts(date);
  const at = new Date(0);
  at.setUTCFullYear(year, month - 1, day);
  return Math.round(at.getTime() / DAY);
}

function fromCount(days: number) {
  const at = new Date(days * DAY);
  return fromParts(at.getUTCFullYear(), at.getUTCMonth() + 1, at.getUTCDate());
}

export function add(date: string, step: Step) {
  const { year, month, day } = parts(date);
  const months = year * 12 + month - 1 + (step.years ?? 0) * 12 + (step.months ?? 0);
  const y = Math.floor(months / 12);
  const m = months - y * 12 + 1;
  const landed = fromParts(y, m, Math.min(day, monthLength(y, m)));
  return fromCount(count(landed) + (step.weeks ?? 0) * 7 + (step.days ?? 0));
}

export const until = (from: string, to: string) => count(to) - count(from);

export function span(from: string, to: string) {
  if (until(from, to) < 0) throw new RangeError("the second date comes before the first");
  const a = parts(from);
  const b = parts(to);
  let months = (b.year - a.year) * 12 + b.month - a.month;
  if (add(from, { months }) > to) months--;
  const days = until(add(from, { months }), to);
  return { years: Math.floor(months / 12), months: months % 12, days };
}

export function weekday(date: string) {
  // The first of January 1970 was a Thursday.
  return ((((count(date) + 3) % 7) + 7) % 7) + 1;
}

export const quarter = (date: string) => Math.ceil(parts(date).month / 3);

export function startOf(date: string, unit: Unit) {
  const { year, month } = parts(date);
  if (unit === "week") return fromCount(count(date) - weekday(date) + 1);
  if (unit === "month") return fromParts(year, month, 1);
  if (unit === "quarter") return fromParts(year, quarter(date) * 3 - 2, 1);
  return fromParts(year, 1, 1);
}

export function endOf(date: string, unit: Unit) {
  const next: Record<Unit, Step> = {
    week: { weeks: 1 },
    month: { months: 1 },
    quarter: { months: 3 },
    year: { years: 1 },
  };
  return add(add(startOf(date, unit), next[unit]), { days: -1 });
}

export const dayOfYear = (date: string) => until(startOf(date, "year"), date) + 1;

export function isoWeek(date: string) {
  // A week belongs to the year that holds its Thursday.
  const thursday = add(date, { days: 4 - weekday(date) });
  return { year: parts(thursday).year, week: Math.ceil(dayOfYear(thursday) / 7) };
}

export function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const sum = h + l - 7 * m + 114;
  return fromParts(year, Math.floor(sum / 31), (sum % 31) + 1);
}

export function range(from: string, to: string, step: Step = { days: 1 }) {
  const all: string[] = [];
  for (let i = 0; all.length < 10_000; i++) {
    const next = add(from, {
      years: (step.years ?? 0) * i,
      months: (step.months ?? 0) * i,
      weeks: (step.weeks ?? 0) * i,
      days: (step.days ?? 0) * i,
    });
    if (next > to || (i > 0 && next <= all[i - 1])) break;
    all.push(next);
  }
  return all;
}

const marks = /YYYY|MMMM|MMM|MM|M|DDDD|DDD|DD|D/g;

export function format(date: string, pattern: string) {
  const { year, month, day } = parts(date);
  const name = WEEKDAYS[weekday(date) - 1];
  const words: Record<string, string> = {
    YYYY: pad(year, 4),
    MMMM: MONTHS[month - 1],
    MMM: MONTHS[month - 1].slice(0, 3),
    MM: pad(month),
    M: String(month),
    DDDD: name,
    DDD: name.slice(0, 3),
    DD: pad(day),
    D: String(day),
  };
  return pattern.replace(marks, (mark) => words[mark]);
}

export function parse(text: string, pattern: string) {
  const order: string[] = [];
  const shape = pattern
    .replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")
    .replace(/YYYY|MM|DD|M|D/g, (mark) => {
      order.push(mark[0]);
      return mark === "YYYY" ? "(\\d{4})" : mark.length === 2 ? "(\\d{2})" : "(\\d{1,2})";
    });
  const found = new RegExp(`^${shape}$`).exec(text);
  if (!found) throw new RangeError(`"${text}" does not look like ${pattern}`);
  const at = (mark: string) => Number(found[order.indexOf(mark) + 1]);
  return fromParts(at("Y"), at("M"), at("D"));
}

export function relative(date: string, from: string) {
  const days = until(from, date);
  if (days === 0) return "today";
  if (Math.abs(days) === 1) return days > 0 ? "tomorrow" : "yesterday";
  const far = days > 0 ? span(from, date) : span(date, from);
  const months = far.years * 12 + far.months;
  const [n, unit] =
    months >= 12
      ? [far.years, "year"]
      : months >= 1
        ? [months, "month"]
        : Math.abs(days) >= 14
          ? [Math.floor(Math.abs(days) / 7), "week"]
          : [Math.abs(days), "day"];
  const words = `${n} ${unit}${n === 1 ? "" : "s"}`;
  return days > 0 ? `in ${words}` : `${words} ago`;
}
