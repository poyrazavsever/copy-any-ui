export type Span = [opens: string, closes: string];
export type Exception = { date: string; name: string; hours: Span[] };
export type Shop = {
  name: string;
  timeZone: string;
  breakName: string;
  phone: string;
  address: string[];
  week: Span[][];
  exceptions: Exception[];
  directions: { from: string; way: string }[];
  firstRender: { date: string; time: string };
};

/**
 * Times are whole minutes on the shop’s own wall clock, counted from 1 January 1970.
 * A row of the week runs from 6:00 to 6:00, so a late night stays on the day it began.
 */
export const DAY = 1440;
export const ROW_START = 360;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const pad = (n: number) => String(n).padStart(2, "0");

export const toMinutes = (date: string, time: string) =>
  (Date.parse(`${date}T00:00:00Z`) / 86400000) * DAY + minutes(time);
export const rowOf = (t: number) => Math.floor((t - ROW_START) / DAY);
export const weekday = (day: number) => (((day + 3) % 7) + 7) % 7;
export const dayName = (day: number) => DAYS[weekday(day)];

const iso = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);
export function dateName(day: number) {
  const [, month, date] = iso(day).split("-");
  return `${Number(date)} ${MONTHS[Number(month) - 1]}`;
}

export function clock(t: number) {
  const m = ((t % DAY) + DAY) % DAY;
  const hour = Math.floor(m / 60);
  return `${hour === 0 ? "00" : hour}:${pad(m % 60)}`;
}

/** The present moment as the shop’s clock on the wall shows it. */
export function shopNow(timeZone: string, at = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return toMinutes(
    `${get("year")}-${get("month")}-${get("day")}`,
    `${get("hour")}:${get("minute")}`,
  );
}

export function exceptionOn(shop: Shop, day: number) {
  const date = iso(day);
  return (
    shop.exceptions.find((e) => e.date === date) ??
    shop.exceptions.find((e) => e.date === date.slice(5))
  );
}

const spread = (day: number, spans: Span[]) =>
  spans.map(([a, b]) => {
    const opens = minutes(a);
    const closes = minutes(b);
    return {
      opens: day * DAY + opens,
      closes: day * DAY + closes + (closes <= opens ? DAY : 0),
    };
  });

export const usualHours = (shop: Shop, day: number) => spread(day, shop.week[weekday(day)]);
export const hoursOn = (shop: Shop, day: number) =>
  spread(day, exceptionOn(shop, day)?.hours ?? shop.week[weekday(day)]);

export const hoursText = (spans: { opens: number; closes: number }[]) =>
  spans.length ? spans.map((s) => `${clock(s.opens)}–${clock(s.closes)}`).join(", ") : "Closed";

export function nextExceptions(shop: Shop, from: number, count: number) {
  const found: { day: number; name: string }[] = [];
  for (let day = from; day < from + 400 && found.length < count; day++) {
    const e = exceptionOn(shop, day);
    if (e) found.push({ day, name: e.name });
  }
  return found;
}

const amount = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`;
const SOON = 90;

function whenOpens(t: number, opens: number) {
  const today = Math.floor(t / DAY);
  const day = Math.floor(opens / DAY);
  const small = t % DAY < ROW_START;
  if (day === today) return "today";
  if (day === today + 1 && !small) return "tomorrow";
  return day - today < 7 ? dayName(day) : `on ${dateName(day)}`;
}

export type Answer = { open: boolean; first: string; second: string; detail: string };

/** The whole answer for one moment: two big lines and one sentence of detail. */
export function answer(shop: Shop, t: number): Answer {
  const today = Math.floor(t / DAY);
  const spans: { opens: number; closes: number; day: number }[] = [];
  for (let day = today - 1; day < today + 30; day++) {
    for (const span of hoursOn(shop, day)) {
      const last = spans[spans.length - 1];
      if (last && span.opens <= last.closes) last.closes = Math.max(last.closes, span.closes);
      else spans.push({ ...span, day });
    }
  }
  const i = spans.findIndex((s) => s.closes > t);
  if (i < 0)
    return { open: false, first: "Closed for", second: "the season", detail: "Please call us." };
  const span = spans[i];

  if (span.opens <= t) {
    const next = spans[i + 1];
    const left = span.closes - t;
    let detail = `We close at ${clock(span.closes)}.`;
    if (next?.day === span.day) {
      detail = `${shop.breakName} is ${clock(span.closes)} to ${clock(next.opens)}, then we are open until ${clock(next.closes)}.`;
    } else if (next) {
      const when = whenOpens(t, next.opens);
      detail = `We close at ${clock(span.closes)} and open again ${/^[A-Z]/.test(when) ? `on ${when}` : when} at ${clock(next.opens)}.`;
    }
    return left <= SOON
      ? { open: true, first: "Open for another", second: amount(left), detail }
      : { open: true, first: "Open until", second: clock(span.closes), detail };
  }

  const wait = span.opens - t;
  const onBreak = i > 0 && spans[i - 1].day === span.day;
  const off = hoursOn(shop, today).length === 0 ? exceptionOn(shop, today) : undefined;
  const reason = off ? `${off.name}: we are closed all day. ` : "";
  const detail = onBreak
    ? `Back at ${clock(span.opens)}, then we are open until ${clock(span.closes)}.`
    : `${reason}${dayName(span.day)}’s hours are ${hoursText(hoursOn(shop, span.day)).replaceAll("–", " to ").replace(", ", " and ")}.`;
  if (wait <= SOON) {
    return {
      open: false,
      first: onBreak ? `${shop.breakName}. Back in` : "Opening in",
      second: amount(wait),
      detail,
    };
  }
  return {
    open: false,
    first: "Closed until",
    second: `${clock(span.opens)} ${whenOpens(t, span.opens)}`,
    detail,
  };
}
