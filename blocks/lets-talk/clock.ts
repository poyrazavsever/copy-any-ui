import { OFFICE, PHONE, SHUT } from "./office";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The calendar day and the hour at the office, wherever the visitor is. */
function atOffice(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: OFFICE.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return {
    // Noon UTC stands for the day, so adding days never trips over the clock change.
    day: new Date(Date.UTC(get("year"), get("month") - 1, get("day"), 12)),
    hour: get("hour") + get("minute") / 60,
  };
}

const plus = (day: Date, n: number) => new Date(day.getTime() + n * 86_400_000);

const hoursOn = (day: Date) =>
  SHUT.includes(day.toISOString().slice(0, 10)) ? null : PHONE[day.getUTCDay()];

export function phoneNow(now: Date): { open: boolean; text: string } {
  const { day, hour } = atOffice(now);
  const today = hoursOn(day);
  if (today && hour >= today.from && hour < today.to)
    return { open: true, text: `Open now, until ${today.to}` };
  if (today && hour < today.from)
    return { open: false, text: `Closed now, opens today at ${today.from}` };
  for (let n = 1; n < 15; n++) {
    const next = plus(day, n);
    const hours = hoursOn(next);
    if (!hours) continue;
    const when = n === 1 ? "tomorrow" : DAYS[next.getUTCDay()];
    return { open: false, text: `Closed now, opens ${when} at ${hours.from}` };
  }
  return { open: false, text: "Closed now" };
}

/** The second working day after today, for example "Tuesday 5 January". */
export function answerBy(now: Date): string {
  let { day } = atOffice(now);
  for (let left = 2; left > 0; ) {
    day = plus(day, 1);
    if (hoursOn(day)) left--;
  }
  const month = day.toLocaleString("en-GB", { month: "long", timeZone: "UTC" });
  return `${DAYS[day.getUTCDay()]} ${day.getUTCDate()} ${month}`;
}
