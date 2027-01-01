/** All times are minutes after midnight in Sant Oriel and Isla Corva, which share one clock. */
const at = (hour: number, minute: number) => hour * 60 + minute;

/** The flight you sit in. Halvik is one hour ahead of Sant Oriel. */
export const NOW = {
  flight: "Tern 418",
  from: { code: "HVK", city: "Halvik", ahead: 60 },
  to: { code: "SOR", city: "Sant Oriel", zone: "1 h behind Halvik" },
  leaves: at(9, 45),
  planned: at(12, 30),
  lands: at(12, 55),
  clock: at(11, 38),
  /** Minutes until you are out of the plane. */
  out: 10,
};

/** The flight you change to. */
export const NEXT = {
  flight: "Tern 82",
  city: "Isla Corva",
  gate: "C14",
  seat: "14C",
  boards: at(13, 35),
  closes: at(13, 55),
  leaves: at(14, 5),
  lands: at(15, 30),
  belt: "6",
  bags: at(15, 45),
  door: "2",
  outside: at(15, 55),
};

/** What lies below, up to which part of the way. */
export const BELOW: { until: number; words: string }[] = [
  { until: 0.05, words: "Leaving Halvik" },
  { until: 0.3, words: "Over the Vellmark hills" },
  { until: 0.72, words: "Over the Grey Sea" },
  { until: 0.95, words: "Along the Oriel coast" },
  { until: 1, words: "Landing in Sant Oriel" },
];

export type Pace = "brisk" | "easy" | "kids";
/** The same way to the gate, in minutes. */
export const PACES: { id: Pace; word: string; minutes: number }[] = [
  { id: "brisk", word: "Brisk", minutes: 6 },
  { id: "easy", word: "Easy", minutes: 9 },
  { id: "kids", word: "With kids", minutes: 15 },
];

export const GROUPS = [
  { number: 1, who: "Families with children", at: NEXT.boards },
  { number: 2, who: "Rows 20 to 32", at: NEXT.boards + 5 },
  { number: 3, who: "Rows 10 to 19, yours", at: NEXT.boards + 10 },
  { number: 4, who: "Rows 1 to 9", at: NEXT.boards + 15 },
];
export const MY_GROUP = 3;

/** Who picks you up, and who you are to them. */
export const PICKUP = {
  driver: "Liv",
  traveller: "Runa",
  parking: "P2",
  free: 30,
  /** Minutes on foot from the car to the door. */
  walk: 4,
};
export type From = "home" | "work";
export const DRIVES: { id: From; word: string; minutes: number }[] = [
  { id: "home", word: "From home", minutes: 35 },
  { id: "work", word: "From work", minutes: 20 },
];

export const clock = (minute: number) =>
  `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;

/** 77 becomes "1 h 17 min". */
export const long = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
