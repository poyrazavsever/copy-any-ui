/** Everything the shop can change: services, barbers, hours and what is already taken. */

export type Service = { id: string; noun: string; note: string; mins: number; price: number };
export type BarberId = "dario" | "anwen" | "selim";
export type Who = BarberId | "anyone";
export type Pick = { service?: string; who?: Who; day?: number; time?: number };
export type Booking = Required<Pick>;
type Span = [start: number, end: number];

export const SHOP = {
  name: "Strop",
  street: "9 Plover Rise, Wenlow",
  phone: "01632 960351",
};

/** The first day of the strip, a Monday. Pass today's date here in a real shop. */
export const FIRST_DAY = "2027-01-11";
export const DAY_COUNT = 14;
/** Starts are offered every quarter of an hour. */
const STEP = 15;

export const SERVICES: Service[] = [
  { id: "cut", noun: "cut", note: "Scissors or clippers, washed if you like", mins: 30, price: 22 },
  { id: "fade", noun: "skin fade", note: "Down to nothing, blended up", mins: 45, price: 27 },
  { id: "both", noun: "cut and beard", note: "The two together, one sitting", mins: 60, price: 34 },
  { id: "beard", noun: "beard trim", note: "Shaped, lined and oiled", mins: 15, price: 14 },
  { id: "shave", noun: "hot towel shave", note: "Open razor, two passes", mins: 45, price: 29 },
  { id: "buzz", noun: "buzz cut", note: "One length all over", mins: 15, price: 13 },
];

const h = (text: string) => {
  const [hours, mins] = text.split(":").map(Number);
  return hours * 60 + mins;
};
const span = (text: string): Span => {
  const [start, end] = text.split("-").map(h);
  return [start, end];
};

/** Working hours by weekday, Monday first. */
export const BARBERS: { id: BarberId; name: string; note: string; hours: (string | null)[] }[] = [
  {
    id: "dario",
    name: "Dario",
    note: "Classic cuts and open razor shaves",
    hours: [null, "9:00-18:00", "9:00-18:00", null, "9:00-18:00", "9:00-16:00", null],
  },
  {
    id: "anwen",
    name: "Anwen",
    note: "Longer hair, curls and scissor work",
    hours: [null, null, "10:00-18:00", "11:00-20:00", "10:00-18:00", null, null],
  },
  {
    id: "selim",
    name: "Selim",
    note: "Skin fades, sharp lines and beards",
    hours: [null, "9:00-18:00", null, "11:00-20:00", null, "9:00-16:00", null],
  },
];

/** Already booked, lunch included. One entry for each of the 14 days. */
const TAKEN: Record<BarberId, string[]> = {
  dario: [
    "",
    "9:00-11:30 12:00-14:15 15:00-17:15",
    "9:00-10:30 11:15-13:45 14:30-15:30 16:00-18:00",
    "",
    "9:00-10:30 11:15-12:15 13:00-15:15 15:45-16:15 17:00-17:30",
    "9:00-16:00",
    "",
    "",
    "9:30-10:30 13:00-13:45 15:00-16:00",
    "10:00-11:45 13:00-14:30 16:30-17:15",
    "",
    "9:00-9:45 11:00-12:00 13:00-13:45 16:00-18:00",
    "9:00-12:30 13:00-15:15",
    "",
  ],
  anwen: [
    "",
    "",
    "10:00-12:30 13:30-14:15 15:30-17:30",
    "11:00-12:30 14:00-16:15 17:00-19:30",
    "10:00-11:00 11:30-14:15 16:00-18:00",
    "",
    "",
    "",
    "",
    "10:00-10:45 13:30-14:15 15:30-16:30",
    "12:00-13:00 15:00-15:45 17:30-19:00",
    "10:30-12:00 13:30-14:15",
    "",
    "",
  ],
  selim: [
    "",
    "10:15-12:45 13:00-15:30 16:15-18:00",
    "",
    "11:00-13:30 14:15-15:00 15:30-20:00",
    "",
    "9:00-10:45 11:15-13:30 14:00-15:30",
    "",
    "",
    "9:00-10:00 12:30-13:15 16:00-17:00",
    "",
    "11:30-12:30 14:30-15:15 17:00-19:15",
    "",
    "9:45-12:15 12:45-14:00",
    "",
  ],
};

export const clock = (mins: number) =>
  `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;

export const serviceOf = (id: string) => SERVICES.find((s) => s.id === id) ?? SERVICES[0];
export const barberName = (id: Who) => BARBERS.find((b) => b.id === id)?.name ?? "anyone";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export function dayOf(index: number) {
  const date = new Date(`${FIRST_DAY}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + index);
  const number = date.getUTCDate();
  const weekday = WEEKDAYS[(date.getUTCDay() + 6) % 7];
  const teen = number > 10 && number < 14;
  const ending = teen ? "th" : (["th", "st", "nd", "rd"][number % 10] ?? "th");
  return {
    index,
    number,
    weekday,
    iso: date.toISOString().slice(0, 10),
    /** The second week says which one it means: "Friday the 22nd". */
    spoken: index < 7 ? weekday : `${weekday} the ${number}${ending}`,
    full: `${weekday} ${number} ${MONTHS[date.getUTCMonth()]}`,
  };
}
export const DAYS = Array.from({ length: DAY_COUNT }, (_, i) => dayOf(i));

/** Starting times at which one barber can do the whole service. */
function startsFor(barber: (typeof BARBERS)[number], day: number, mins: number) {
  const hours = barber.hours[day % 7];
  if (!hours) return [];
  const [open, close] = span(hours);
  const taken = TAKEN[barber.id][day].split(" ").filter(Boolean).map(span);
  const starts: number[] = [];
  for (let t = open; t + mins <= close; t += STEP) {
    if (taken.every(([from, to]) => t + mins <= from || t >= to)) starts.push(t);
  }
  return starts;
}

const team = (who: Who) => BARBERS.filter((b) => who === "anyone" || b.id === who);

export function freeStarts(who: Who, day: number, mins: number) {
  const all = team(who).flatMap((b) => startsFor(b, day, mins));
  return [...new Set(all)].sort((a, b) => a - b);
}

/** Who will really be holding the scissors. "Anyone" gets the first barber who is free. */
export function handsFor({ service, who, day, time }: Booking): BarberId {
  const { mins } = serviceOf(service);
  const found = team(who).find((b) => startsFor(b, day, mins).includes(time));
  return found?.id ?? team(who)[0].id;
}

export const isOpen = (who: Who, day: number) => team(who).some((b) => b.hours[day % 7]);

/** Free stretches of the day, joined up, for drawing. */
export function freeSpans(who: Who, day: number, mins: number) {
  const spans: Span[] = [];
  for (const start of freeStarts(who, day, mins)) {
    const last = spans.at(-1);
    if (last && start <= last[1]) last[1] = start + mins;
    else spans.push([start, start + mins]);
  }
  return spans;
}

export function firstFree(who: Who, mins: number) {
  for (const day of DAYS) {
    const [time] = freeStarts(who, day.index, mins);
    if (time !== undefined) return { day: day.index, time };
  }
}

/** Drops a day or a time that no longer fits the service or the barber. */
export function tidy(pick: Pick): { pick: Pick; dropped?: string } {
  const { service, who, day, time } = pick;
  if (!service || !who || day === undefined) return { pick };
  const starts = freeStarts(who, day, serviceOf(service).mins);
  if (!starts.length) {
    const text = who === "anyone" ? "Nobody has room" : `${barberName(who)} has no room`;
    return {
      pick: { service, who },
      dropped: `${text} for that on ${dayOf(day).spoken}. Pick another day.`,
    };
  }
  if (time !== undefined && !starts.includes(time)) {
    return {
      pick: { service, who, day },
      dropped: `${clock(time)} no longer fits. These times do.`,
    };
  }
  return { pick };
}

export const summary = (b: Booking) =>
  `A ${serviceOf(b.service).noun} with ${barberName(b.who)} on ${dayOf(b.day).spoken} at ${clock(b.time)}.`;

/** A calendar file, made in the browser. Times are local to the shop. */
export function calendarFile(b: Booking, stamp: string) {
  const { noun, mins, price } = serviceOf(b.service);
  const date = dayOf(b.day).iso.replaceAll("-", "");
  const at = (t: number) =>
    `${date}T${String(Math.floor(t / 60)).padStart(2, "0")}${String(t % 60).padStart(2, "0")}00`;
  const safe = (text: string) => text.replace(/([,;\\])/g, "\\$1");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Strop//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${at(b.time)}-${handsFor(b)}@strop.example`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${at(b.time)}`,
    `DTEND:${at(b.time + mins)}`,
    `SUMMARY:${safe(`A ${noun} with ${barberName(handsFor(b))}`)}`,
    `LOCATION:${safe(`${SHOP.name}, ${SHOP.street}`)}`,
    `DESCRIPTION:${safe(`£${price}, paid in the shop. To change it call ${SHOP.phone}.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
