export type Kind = "bike" | "ebike" | "scooter";

export type Wheels = {
  kind: Kind;
  name: string;
  /** Pounds per hour, and the most a day can cost. */
  hour: number;
  day: number;
  deposit: number;
  /** Relaxed average along the coast road, in miles per hour. */
  pace: number;
  seat: string;
  range: string;
  speed: string;
  licence: string;
  age: string;
  helmet: string;
};

export const WHEELS: Wheels[] = [
  {
    kind: "bike",
    name: "Bike",
    hour: 5,
    day: 24,
    deposit: 50,
    pace: 8,
    seat: "74 to 104 cm",
    range: "Up to your legs",
    speed: "Yours",
    licence: "None",
    age: "Any",
    helmet: "Free. Under 14, always on",
  },
  {
    kind: "ebike",
    name: "E-bike",
    hour: 11,
    day: 48,
    deposit: 150,
    pace: 12,
    seat: "76 to 100 cm",
    range: "55 miles",
    speed: "Helps to 15.5 mph",
    licence: "None",
    age: "14",
    helmet: "Free, and a good idea",
  },
  {
    kind: "scooter",
    name: "Scooter",
    hour: 18,
    day: 79,
    deposit: 300,
    pace: 20,
    seat: "78 cm",
    range: "60 miles",
    speed: "28 mph",
    licence: "Moped or car licence*",
    age: "18",
    helmet: "Free. Required by law",
  },
];

export const wheels = (kind: Kind) => WHEELS.find((w) => w.kind === kind) ?? WHEELS[0];

export type Stop = { name: string; miles: number };

/** The six stops along the bay, in miles from the shop door. */
export const STOPS: Stop[] = [
  { name: "Boat Sheds", miles: 3 },
  { name: "Long Sand", miles: 6 },
  { name: "Salt Café", miles: 9 },
  { name: "The Pines", miles: 13 },
  { name: "Seal Rocks", miles: 18 },
  { name: "Far Light", miles: 24 },
];
export const ROAD_MILES = 24;

export const MAX_HOURS = 8;
/** We keep at least this many minutes of every hour for stopping. */
const REST_PER_HOUR = 15;

export const OPEN = 9 * 60;
export const LAST_BACK = 19 * 60 + 30;

export type Trip = { stop: Stop; index: number; riding: number; resting: number };

/** Minutes in the saddle, there and back. */
const ride = (kind: Kind, miles: number) => Math.round((2 * miles * 60) / wheels(kind).pace);

/** The furthest stop you can reach and return from, with a proper break. */
export function trip(kind: Kind, hours: number): Trip {
  let index = 0;
  STOPS.forEach((stop, i) => {
    if (ride(kind, stop.miles) <= hours * (60 - REST_PER_HOUR)) index = i;
  });
  const riding = ride(kind, STOPS[index].miles);
  return { stop: STOPS[index], index, riding, resting: hours * 60 - riding };
}

/** The shortest hire that reaches a stop. */
export function hoursFor(kind: Kind, index: number) {
  for (let h = 1; h < MAX_HOURS; h++) if (trip(kind, h).index >= index) return h;
  return MAX_HOURS;
}

export const price = (w: { hour: number; day: number }, hours: number) =>
  Math.min(w.hour * hours, w.day);

export const CHILD_BIKE = { hour: 3, day: 12, deposit: 50 };

export type Fit = { ok: boolean; size: string; note: string; child?: boolean };

export const SHORTEST = 115;
export const TALLEST = 200;

type Band = { from: number; size: string; note: string; child?: boolean; no?: boolean };

export const BANDS: Record<Kind, Band[]> = {
  bike: [
    { from: 115, size: "20 in", note: "Children's bike, 20 inch wheels", child: true },
    { from: 135, size: "24 in", note: "Children's bike, 24 inch wheels", child: true },
    { from: 150, size: "S", note: "Small frame" },
    { from: 164, size: "M", note: "Medium frame" },
    { from: 176, size: "L", note: "Large frame" },
    { from: 189, size: "XL", note: "Extra large frame" },
  ],
  ebike: [
    {
      from: 115,
      size: "Too short",
      note: "Our e-bikes start at 155 cm. Pick a bike instead",
      no: true,
    },
    { from: 155, size: "S", note: "Small frame" },
    { from: 170, size: "M", note: "Medium frame" },
    { from: 185, size: "L", note: "Large frame" },
  ],
  scooter: [
    {
      from: 115,
      size: "Too short",
      note: "Our scooters start at 155 cm. Pick a bike instead",
      no: true,
    },
    { from: 155, size: "One size", note: "One size, both feet on the ground" },
  ],
};

export function fit(kind: Kind, height: number): Fit {
  const bands = BANDS[kind];
  const b = [...bands].reverse().find((x) => height >= x.from) ?? bands[0];
  return { ok: !b.no, size: b.size, note: b.note, child: b.child };
}

export type ExtraId = "trailer" | "tag" | "seat";
export const EXTRAS: { id: ExtraId; name: string; who: string; price: number }[] = [
  { id: "trailer", name: "Trailer", who: "two children, 1 to 5", price: 12 },
  { id: "tag", name: "Tag-along", who: "one child, 5 to 8", price: 10 },
  { id: "seat", name: "Child seat", who: "up to 22 kg", price: 6 },
];

export type Rider = { id: number; kind: Kind; height: number };

export type FamilySet = {
  id: "trailer" | "tag" | "small";
  name: string;
  who: string;
  holds: string;
  price: number;
  apart: number;
  heights: number[];
  extras: ExtraId[];
};

/** Set prices are for the whole day: five hours or more. */
export const SET_HOURS = 5;
export const SETS: FamilySet[] = [
  {
    id: "trailer",
    name: "Asleep by Long Sand",
    who: "Two adults, two children under 5",
    holds: "Two bikes and a covered trailer",
    price: 52,
    apart: 60,
    heights: [168, 180],
    extras: ["trailer"],
  },
  {
    id: "tag",
    name: "One pedals, one waves",
    who: "Two adults, a toddler and a child of 5 to 8",
    holds: "Two bikes, a tag-along and a child seat",
    price: 56,
    apart: 64,
    heights: [168, 180],
    extras: ["tag", "seat"],
  },
  {
    id: "small",
    name: "Everybody pedals",
    who: "Two adults, two children over 115 cm",
    holds: "Two bikes and two children's bikes",
    price: 62,
    apart: 72,
    heights: [168, 180, 125, 140],
    extras: [],
  },
];

/** The set a booking amounts to, if it is one. */
export function matchSet(riders: Rider[], extras: ExtraId[], hours: number) {
  if (hours < SET_HOURS || riders.some((r) => r.kind !== "bike")) return undefined;
  const small = riders.filter((r) => fit(r.kind, r.height).child).length;
  const big = riders.length - small;
  return SETS.find((set) => {
    const kids = set.heights.filter((h) => fit("bike", h).child).length;
    return (
      big === set.heights.length - kids &&
      small === kids &&
      extras.length === set.extras.length &&
      set.extras.every((e) => extras.includes(e))
    );
  });
}

export function quote(riders: Rider[], extras: ExtraId[], hours: number) {
  const lines = riders.map((r) => {
    const f = fit(r.kind, r.height);
    const rate = f.child ? CHILD_BIKE : wheels(r.kind);
    return {
      id: r.id,
      name: f.child ? "Children's bike" : wheels(r.kind).name,
      size: f.size,
      ok: f.ok,
      cost: price(rate, hours),
      deposit: rate.deposit,
    };
  });
  const added = EXTRAS.filter((e) => extras.includes(e.id));
  const full = [...lines.map((l) => l.cost), ...added.map((e) => e.price)].reduce(
    (a, b) => a + b,
    0,
  );
  const set = matchSet(riders, extras, hours);
  const saving = set ? full - set.price : 0;
  return {
    lines,
    added,
    set,
    saving,
    total: full - saving,
    deposit: lines.reduce((a, l) => a + l.deposit, 0),
    ok: lines.every((l) => l.ok),
  };
}

export const clock = (min: number) =>
  `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

export function span(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export const feet = (cm: number) => {
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)} ft ${inches % 12} in`;
};

/** Ten minutes to load the van, then about 24 mph along the bay. */
export const vanMinutes = (miles: number) => 10 + Math.round(miles * 2.5);

export type Leg = { ride: number; miles: number; at?: string; stay?: number; what?: string };
export const DAY_START = 9 * 60 + 30;
/** The e-bike day: miles at 12 mph, stays in minutes. */
export const DAY: Leg[] = [
  {
    ride: 30,
    miles: 6,
    at: "Long Sand",
    stay: 75,
    what: "Swim before the car parks fill. The sand is firm enough to lean a bike on its stand.",
  },
  {
    ride: 60,
    miles: 12,
    at: "Seal Rocks",
    stay: 60,
    what: "Lock up at the gate and walk the last bit. Stay behind the rope, the seals are resting.",
  },
  {
    ride: 45,
    miles: 9,
    at: "Salt Café",
    stay: 60,
    what: "Late lunch on the way home. They will charge your battery while you eat.",
  },
  { ride: 45, miles: 9 },
];
export const DAY_HOURS = 7;

export const PHONE = "01632 960627";
export const PHONE_HREF = "tel:+441632960627";
