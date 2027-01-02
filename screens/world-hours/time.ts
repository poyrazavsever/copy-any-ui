/** A moment is always milliseconds since 1970, as in `Date.now()`. Local time is made from it here only. */
export const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;
const QUARTER = 15 * MINUTE;

const formats = new Map<string, Intl.DateTimeFormat>();
const known = new Map<string, number>();

/** Minutes ahead of UTC in a zone at a moment. */
export function offsetAt(zone: string, at: number): number {
  // Clocks only ever change on a quarter of an hour, so one answer holds for all of it.
  const quarter = Math.floor(at / QUARTER) * QUARTER;
  const key = `${zone} ${quarter}`;
  const before = known.get(key);
  if (before !== undefined) return before;

  let format = formats.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });
    formats.set(zone, format);
  }
  const part: Record<string, number> = {};
  for (const { type, value } of format.formatToParts(quarter)) part[type] = Number(value);
  // Some phones write midnight as 24.
  const wall = Date.UTC(part.year, part.month - 1, part.day, part.hour % 24, part.minute);
  const offset = (wall - quarter) / MINUTE;
  known.set(key, offset);
  return offset;
}

/** Midnight of the local day, written as if the zone were UTC. Add days and minutes, then `momentOf`. */
export function dayOf(zone: string, at: number): number {
  return Math.floor((at + offsetAt(zone, at) * MINUTE) / DAY) * DAY;
}

/** Minutes since local midnight. */
export function minuteOf(zone: string, at: number): number {
  return Math.floor((at + offsetAt(zone, at) * MINUTE - dayOf(zone, at)) / MINUTE);
}

/** The moment a clock in this zone shows `minute` on `day` (from `dayOf`). */
export function momentOf(zone: string, day: number, minute = 0): number {
  const wall = day + minute * MINUTE;
  const near = wall - offsetAt(zone, wall) * MINUTE;
  return wall - offsetAt(zone, near) * MINUTE;
}

const two = (n: number) => String(n).padStart(2, "0");

export function clock(zone: string, at: number): string {
  const minute = minuteOf(zone, at);
  return `${two(Math.floor(minute / 60))}:${two(minute % 60)}`;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export const weekday = (day: number) => DAYS[new Date(day).getUTCDay()];
export const dateOf = (day: number) => new Date(day).getUTCDate();
export const longDate = (day: number) =>
  `${weekday(day)} ${dateOf(day)} ${MONTHS[new Date(day).getUTCMonth()]}`;

/** How far ahead of home a zone is at a moment, in minutes. */
export const aheadOf = (home: string, zone: string, at: number) =>
  offsetAt(zone, at) - offsetAt(home, at);

/** "+5:30", "−4 h". */
export function shortGap(minutes: number): string {
  if (minutes === 0) return "Same";
  const whole = Math.floor(Math.abs(minutes) / 60);
  const rest = Math.abs(minutes) % 60;
  return `${minutes < 0 ? "−" : "+"}${rest ? `${whole}:${two(rest)}` : `${whole} h`}`;
}

/** "5 h 30 ahead", "same time". */
export function longGap(minutes: number): string {
  if (minutes === 0) return "same time";
  const whole = Math.floor(Math.abs(minutes) / 60);
  const rest = Math.abs(minutes) % 60;
  const size = [whole && `${whole} h`, rest && (whole ? rest : `${rest} min`)];
  return `${size.filter(Boolean).join(" ")} ${minutes < 0 ? "behind" : "ahead"}`;
}
