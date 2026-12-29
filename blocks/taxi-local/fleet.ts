import { milesTenths, PLACES, type PlaceId, tenthsBetween } from "./town";

export const PHONE = "01632 960513";
export const PHONE_HREF = "tel:+441632960513";

/** Every sum on the page is made from these figures. All in pence. */
export const TARIFF = {
  day: { start: 350, mile: 250, wait: 30 },
  night: { start: 450, mile: 300, wait: 35 },
  estate: 200,
  eight: 500,
  school: 550,
} as const;

export type CarKind = "saloon" | "estate" | "eight" | "chair";
export type ShiftId = "early" | "late" | "night";

export const CARS: Record<CarKind, { name: string; extra: number; note: string }> = {
  saloon: { name: "Saloon", extra: 0, note: "up to 4 people, 2 cases" },
  estate: { name: "Estate", extra: TARIFF.estate, note: "up to 4 people, 5 cases" },
  eight: { name: "Eight-seater", extra: TARIFF.eight, note: "up to 8 people, 6 cases" },
  chair: { name: "Wheelchair car", extra: 0, note: "a chair, 3 others, 2 cases" },
};

export type Driver = { name: string; car: number; kind: CarKind; note: string };

export const SHIFTS: { id: ShiftId; name: string; hours: string; drivers: Driver[] }[] = [
  {
    id: "early",
    name: "Early",
    hours: "6:00 to 14:00",
    drivers: [
      { name: "Rosalind", car: 1, kind: "saloon", note: "Here since 2009" },
      { name: "Emeka", car: 2, kind: "saloon", note: "Knows the ward sister" },
      { name: "Birger", car: 3, kind: "saloon", note: "Speaks Norwegian" },
      { name: "Halina", car: 6, kind: "estate", note: "Speaks Polish" },
      { name: "Gethin", car: 8, kind: "eight", note: "Drives the school run" },
      { name: "Soledad", car: 9, kind: "chair", note: "Speaks Spanish" },
    ],
  },
  {
    id: "late",
    name: "Late",
    hours: "14:00 to 22:00",
    drivers: [
      { name: "Nasrin", car: 1, kind: "saloon", note: "Speaks Bengali" },
      { name: "Callum", car: 4, kind: "saloon", note: "Radio off, if you like" },
      { name: "Zoltan", car: 6, kind: "estate", note: "Speaks Hungarian" },
      { name: "Aroha", car: 8, kind: "eight", note: "Drives them home again" },
      { name: "Pascal", car: 9, kind: "chair", note: "Speaks French" },
    ],
  },
  {
    id: "night",
    name: "Night",
    hours: "22:00 to 6:00",
    drivers: [
      { name: "Bashir", car: 5, kind: "saloon", note: "Waits until your door shuts" },
      { name: "Linnea", car: 7, kind: "estate", note: "First flights are hers" },
      { name: "Dougal", car: 8, kind: "eight", note: "Here since 1998" },
      { name: "Tevita", car: 9, kind: "chair", note: "Speaks Tongan" },
    ],
  },
];

export type Ride = {
  from: PlaceId;
  to: PlaceId;
  night: boolean;
  people: number;
  cases: number;
  chair: boolean;
};

export type Quote = {
  tenths: number;
  start: number;
  road: number;
  extra: number;
  sum: number;
  kind: CarKind;
  minutes: number;
  driver: Driver;
};

export function kindFor({ people, cases, chair }: Pick<Ride, "people" | "cases" | "chair">) {
  if (chair) return "chair";
  if (people > 4 || cases > 5) return "eight";
  return cases > 2 ? "estate" : "saloon";
}

/** Where a free car of each kind waits, and the car that waits there. */
function ranks(kind: CarKind, night: boolean): { at: PlaceId; car: number }[] {
  if (kind === "estate") return [{ at: "market", car: night ? 7 : 6 }];
  if (kind === "eight") return [{ at: "rugby", car: 8 }];
  if (kind === "chair") return [{ at: "hospital", car: 9 }];
  if (night) return [{ at: "market", car: 5 }];
  return [
    { at: "market", car: 1 },
    { at: "station", car: 2 },
    { at: "hospital", car: 3 },
  ];
}

export function quote(ride: Ride): Quote {
  const rate = ride.night ? TARIFF.night : TARIFF.day;
  const kind = kindFor(ride);
  const tenths = tenthsBetween(ride.from, ride.to);
  const road = (tenths * rate.mile) / 10;
  const extra = CARS[kind].extra;
  const near = ranks(kind, ride.night)
    .map((r) => ({ car: r.car, away: tenthsBetween(r.at, ride.from) }))
    .reduce((a, b) => (b.away < a.away ? b : a));
  const shift = SHIFTS[ride.night ? 2 : 0];
  return {
    tenths,
    start: rate.start,
    road,
    extra,
    sum: rate.start + road + extra,
    kind,
    minutes: 2 + Math.round(near.away * 0.35),
    driver: shift.drivers.find((d) => d.car === near.car) ?? shift.drivers[0],
  };
}

export const money = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const placeName = (id: PlaceId) => PLACES.find((p) => p.id === id)?.name ?? id;
export const miles = milesTenths;

export type Run = {
  id: string;
  name: string;
  miles: number;
  minutes: number;
  day: number;
  night: number;
};

/** Long runs, from any door in Dunmorrow. In whole pounds. */
export const RUNS: Run[] = [
  { id: "hexley", name: "Hexley Airport", miles: 31, minutes: 50, day: 62, night: 74 },
  { id: "moor", name: "Carrow Moor Airport", miles: 58, minutes: 80, day: 112, night: 134 },
  { id: "royal", name: "Hexley Royal Infirmary", miles: 29, minutes: 45, day: 56, night: 67 },
  { id: "child", name: "Hexley Children’s Hospital", miles: 30, minutes: 45, day: 58, night: 69 },
  { id: "renal", name: "Aldermoor Dialysis Unit", miles: 17, minutes: 30, day: 38, night: 46 },
  { id: "eye", name: "Thorley Eye Clinic", miles: 12, minutes: 25, day: 29, night: 34 },
];
