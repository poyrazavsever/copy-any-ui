/** The day in one typed place. Times are minutes since midnight, money is whole pounds. */

export const NOW = 640;
export const OPEN = 480;
export const CLOSE = 1020;
const LUNCH = [750, 780] as const;
export const DAY_HOURS = (CLOSE - OPEN - (LUNCH[1] - LUNCH[0])) / 60;
export const RATE = 58;
export const SPACES = 8;

export const LIFTS = ["one", "two", "three"] as const;
export const MECHANICS = ["Soraya", "Anders", "Dilan"] as const;
export type Mechanic = (typeof MECHANICS)[number];
export type Body = "city" | "hatch" | "saloon" | "estate" | "tall" | "van";
export type Line = { what: string; hours: number; parts: number };

export type Extra = Line & {
  /** What the customer reads. */
  why: string;
  answer: "open" | "sent" | "yes" | "no";
};

export type Car = {
  id: string;
  /** Two letters, then a number that starts with zero: a made-up format. */
  plate: string;
  body: Body;
  paint: string;
  about: string;
  owner: string;
  job: string;
  mechanic: Mechanic;
  lines: Line[];
  /** When the parts come in; undefined means they are on the shelf. */
  partsAt?: number;
  promised: number;
  /** The time first agreed, once a new one has been sent. */
  was?: number;
  /** Start of the work and the minutes done so far. */
  from?: number;
  worked: number;
  place: { at: "lift" | "yard"; n: number } | { at: "gone" };
  doneAt?: number;
  /** Shows once the car is up in the air. */
  extra?: Extra;
};

export const START: Car[] = [
  {
    id: "brakes",
    plate: "KT 0418",
    body: "hatch",
    paint: "#b9c1c8",
    about: "Hatchback, 61,400 miles",
    owner: "Halima Nasser",
    job: "Brakes",
    mechanic: "Soraya",
    lines: [
      { what: "Front discs and pads", hours: 1.5, parts: 118 },
      { what: "Rear pads and handbrake", hours: 1.5, parts: 46 },
      { what: "Brake fluid", hours: 0.5, parts: 12 },
    ],
    promised: 720,
    from: 480,
    worked: 160,
    place: { at: "lift", n: 1 },
    extra: {
      what: "Rear brake hoses",
      hours: 1,
      parts: 36,
      why: "Both rear brake hoses are cracked and we advise changing them now.",
      answer: "open",
    },
  },
  {
    id: "clutch",
    plate: "BO 0127",
    body: "estate",
    paint: "#7f8b96",
    about: "Estate, 118,200 miles",
    owner: "Bram Visser",
    job: "Clutch",
    mechanic: "Anders",
    lines: [
      { what: "Clutch kit", hours: 4.5, parts: 210 },
      { what: "Gearbox oil", hours: 0.5, parts: 24 },
    ],
    promised: 780,
    from: 480,
    worked: 160,
    place: { at: "lift", n: 0 },
  },
  {
    id: "exhaust",
    plate: "LU 0906",
    body: "city",
    paint: "#eef1f3",
    about: "City car, 44,900 miles",
    owner: "Joon-ho Seo",
    job: "Exhaust",
    mechanic: "Dilan",
    lines: [{ what: "Rear silencer and pipe", hours: 1.5, parts: 142 }],
    promised: 750,
    worked: 0,
    place: { at: "yard", n: 0 },
    extra: {
      what: "Exhaust hanger",
      hours: 0.5,
      parts: 18,
      why: "The bracket that holds the pipe has rusted through and the new exhaust needs a sound one.",
      answer: "open",
    },
  },
  {
    id: "tyres",
    plate: "MI 0381",
    body: "tall",
    paint: "#98a3ad",
    about: "Family car, 52,700 miles",
    owner: "Paloma Rios",
    job: "Four tyres",
    mechanic: "Soraya",
    lines: [{ what: "Four tyres, fitted and balanced", hours: 1, parts: 312 }],
    promised: 780,
    worked: 0,
    place: { at: "yard", n: 1 },
  },
  {
    id: "bearing",
    plate: "ZE 0815",
    body: "hatch",
    paint: "#dce1e5",
    about: "Hatchback, 87,300 miles",
    owner: "Emeka Duru",
    job: "Wheel bearing",
    mechanic: "Anders",
    lines: [{ what: "Front left wheel bearing", hours: 2, parts: 74 }],
    promised: 900,
    worked: 0,
    place: { at: "yard", n: 2 },
  },
  {
    id: "springs",
    plate: "HE 0274",
    body: "van",
    paint: "#f4f6f7",
    about: "Van, 132,000 miles",
    owner: "Stellan Krog",
    job: "Rear springs",
    mechanic: "Dilan",
    lines: [{ what: "Rear springs, both sides", hours: 2, parts: 96 }],
    partsAt: 780,
    promised: 900,
    worked: 0,
    place: { at: "yard", n: 3 },
  },
  {
    id: "alternator",
    plate: "SO 0662",
    body: "saloon",
    paint: "#a7b0b8",
    about: "Saloon, 96,800 miles",
    owner: "Viktoria Hale",
    job: "Alternator",
    mechanic: "Soraya",
    lines: [{ what: "Alternator and belt", hours: 1.5, parts: 228 }],
    partsAt: 840,
    promised: 990,
    worked: 0,
    place: { at: "yard", n: 4 },
  },
  {
    id: "service",
    plate: "RA 0553",
    body: "saloon",
    paint: "#cfd5da",
    about: "Saloon, 73,500 miles",
    owner: "Rosalind Tew",
    job: "Full service",
    mechanic: "Dilan",
    lines: [
      { what: "Full service", hours: 2, parts: 64 },
      { what: "Air and cabin filters", hours: 0.5, parts: 31 },
    ],
    promised: 660,
    from: 480,
    worked: 150,
    doneAt: 630,
    place: { at: "yard", n: 5 },
  },
];

export const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const first = (name: string) => name.split(" ")[0];
export const price = (l: Line) => l.hours * RATE + l.parts;
export const span = (m: number) =>
  m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;

/** Everything the customer has agreed to pay for. */
export const linesOf = (car: Car): Line[] =>
  car.extra?.answer === "yes" ? [...car.lines, car.extra] : car.lines;
export const hoursOf = (car: Car) => linesOf(car).reduce((n, l) => n + l.hours, 0);
export const totalOf = (car: Car) => linesOf(car).reduce((n, l) => n + price(l), 0);

/** When work of so many minutes ends, with half an hour for lunch. */
export function endOf(start: number, minutes: number) {
  const t = start >= LUNCH[0] && start < LUNCH[1] ? LUNCH[1] : start;
  return t < LUNCH[0] && t + minutes > LUNCH[0] ? t + minutes + 30 : t + minutes;
}

export type Slot = { start: number; finish: number };
export type Plan = Record<string, Slot>;

/** A mechanic finishes the car on the lift, then takes the earliest promise that has its parts. */
export function planOf(cars: Car[]): Plan {
  const plan: Plan = {};
  for (const mechanic of MECHANICS) {
    let t = NOW;
    const mine = cars.filter((c) => c.mechanic === mechanic && c.place.at !== "gone" && !c.doneAt);
    const left = mine.filter((c) => c.place.at === "yard");
    const put = (car: Car) => {
      const start = t >= LUNCH[0] && t < LUNCH[1] ? LUNCH[1] : t;
      const finish = endOf(start, Math.max(0, hoursOf(car) * 60 - car.worked));
      plan[car.id] = { start, finish };
      t = finish;
    };
    for (const car of mine) if (car.place.at === "lift") put(car);
    while (left.length) {
      const ready = left.filter((c) => (c.partsAt ?? 0) <= t);
      const next = ready.length
        ? ready.reduce((a, b) => (b.promised < a.promised ? b : a))
        : left.reduce((a, b) => ((b.partsAt ?? 0) < (a.partsAt ?? 0) ? b : a));
      t = Math.max(t, next.partsAt ?? 0);
      put(next);
      left.splice(left.indexOf(next), 1);
    }
  }
  return plan;
}

export const lateBy = (car: Car, plan: Plan) =>
  Math.max(0, (plan[car.id]?.finish ?? 0) - car.promised);

/** The one thing each car is waiting for. */
export function holdOf(car: Car, plan: Plan) {
  if (car.doneAt) return `${first(car.owner)} can collect`;
  if (car.place.at === "lift")
    return car.extra?.answer === "sent"
      ? `Waits for ${first(car.owner)}'s answer`
      : `${span(hoursOf(car) * 60 - car.worked)} of work left`;
  if ((car.partsAt ?? 0) > NOW) return `Parts come at ${clock(car.partsAt ?? 0)}`;
  return plan[car.id]?.start === NOW ? "Needs a lift" : `Waits for ${car.mechanic}`;
}

const quarter = (t: number) => Math.ceil(t / 15) * 15;

/** The time we would promise with the extra work in. */
export function promiseWithExtra(car: Car, cars: Car[]) {
  const extra = car.extra;
  if (!extra) return car.promised;
  const agreed: Car = { ...car, extra: { ...extra, answer: "yes" } };
  const plan = planOf(cars.map((c) => (c.id === car.id ? agreed : c)));
  return Math.max(car.promised, quarter(plan[car.id]?.finish ?? 0));
}

export const newPromise = (car: Car, plan: Plan) =>
  Math.max(car.promised, quarter(plan[car.id]?.finish ?? 0));

/** Why the car cannot go up right now, or nothing when it can. */
export function blockOf(car: Car, cars: Car[]) {
  const on = cars.filter((c) => c.place.at === "lift");
  const busy = on.find((c) => c.mechanic === car.mechanic);
  if ((car.partsAt ?? 0) > NOW) return `The parts come at ${clock(car.partsAt ?? 0)}.`;
  if (on.length === LIFTS.length) return "All three lifts are taken.";
  if (busy) return `${car.mechanic} is still on ${busy.plate}.`;
}

/** The car to bring in next: the earliest promise that could start now. */
export const nextUp = (cars: Car[]) =>
  cars
    .filter((c) => c.place.at === "yard" && !c.doneAt && !blockOf(c, cars))
    .sort((a, b) => a.promised - b.promised)[0];
