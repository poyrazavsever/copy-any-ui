import { PITCHES, type Pitch, type Size, sleeps } from "./meadow";
import type { TentKind } from "./tent";

/** June 2027 starts on a Tuesday. Night n is the night from June n to June n + 1. */
export const NIGHTS = 30;
export const MONTH_STARTS_ON = 1;
const NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const weekday = (day: number) => NAMES[(day - 1 + MONTH_STARTS_ON) % 7];
export const dayName = (day: number) =>
  day > NIGHTS ? `${weekday(day)} ${day - NIGHTS} July` : `${weekday(day)} ${day} June`;

export const WEEKEND_EXTRA = 6;
export const isWeekend = (night: number) => ["Fri", "Sat"].includes(weekday(night));
export const MAX_NIGHTS = 14;

export interface Hire {
  kind: TentKind;
  name: string;
  sleeps: number;
  /** Pounds a night, already standing when you arrive. */
  price: number;
  fits: Size[];
}

export const HIRE: Hire[] = [
  { kind: "ridge", name: "Ridge", sleeps: 2, price: 14, fits: ["small", "medium", "large"] },
  { kind: "bell", name: "Bell", sleeps: 6, price: 26, fits: ["large"] },
  { kind: "tunnel", name: "Tunnel", sleeps: 4, price: 18, fits: ["medium", "large"] },
];

export const RATES = { adult: 7, child: 4, dog: 3 };

export interface Party {
  adults: number;
  children: number;
  dogs: number;
}

export interface Stay {
  pitch: Pitch;
  /** First night and number of nights. */
  from: number;
  nights: number;
  party: Party;
  tent: TentKind | "own";
}

export interface Line {
  label: string;
  sum: number;
}

export const nightsOf = (from: number, nights: number) =>
  Array.from({ length: nights }, (_, i) => from + i);

/** Two people are in the price of the pitch, adults first. */
export function price(stay: Stay): { lines: Line[]; total: number } {
  const { pitch, party, nights } = stay;
  const plural = nights === 1 ? "night" : "nights";
  const lines: Line[] = [
    { label: `Pitch ${pitch.id}, ${nights} ${plural}`, sum: pitch.price * nights },
  ];
  const weekend = nightsOf(stay.from, nights).filter(isWeekend).length;
  if (weekend)
    lines.push({
      label: `Friday or Saturday, ${weekend} × £${WEEKEND_EXTRA}`,
      sum: weekend * WEEKEND_EXTRA,
    });
  const paidAdults = Math.max(0, party.adults - 2);
  const paidChildren = Math.max(0, party.children - Math.max(0, 2 - party.adults));
  if (paidAdults) {
    lines.push({
      label: `${paidAdults} more ${paidAdults === 1 ? "adult" : "adults"}`,
      sum: paidAdults * RATES.adult * nights,
    });
  }
  if (paidChildren) {
    lines.push({
      label: `${paidChildren} ${paidChildren === 1 ? "child" : "children"}`,
      sum: paidChildren * RATES.child * nights,
    });
  }
  if (party.dogs) {
    lines.push({
      label: party.dogs === 1 ? "Dog" : `${party.dogs} dogs`,
      sum: party.dogs * RATES.dog * nights,
    });
  }
  const hired = HIRE.find((tent) => tent.kind === stay.tent);
  if (hired) lines.push({ label: `${hired.name} tent, standing`, sum: hired.price * nights });
  return { lines, total: lines.reduce((sum, line) => sum + line.sum, 0) };
}

/** What stands in the way of this stay, in words, or null. */
export function problem(stay: Stay): string | null {
  const { pitch, party, tent } = stay;
  const people = party.adults + party.children;
  const hired = HIRE.find((item) => item.kind === tent);
  if (hired && !hired.fits.includes(pitch.size)) {
    return hired.kind === "bell"
      ? "The Bell needs a large pitch for its fourteen guy lines."
      : `The ${hired.name} is too long for a small pitch.`;
  }
  if (people > sleeps(pitch.size)) {
    return `Pitch ${pitch.id} is for ${sleeps(pitch.size)} people. You are ${people}.`;
  }
  if (hired && people > hired.sleeps)
    return `The ${hired.name} sleeps ${hired.sleeps}. You are ${people}.`;
  const lost = nightsOf(stay.from, stay.nights).find((night) => isTaken(pitch.id, night));
  if (lost) return `Pitch ${pitch.id} is taken on ${dayName(lost)}.`;
  return null;
}

/** Stays other people have already booked: pitch, first night, nights, tent. */
export const BOOKED: [number, number, number, TentKind][] = [
  [1, 11, 2, "ridge"],
  [1, 25, 3, "ridge"],
  [2, 4, 5, "tunnel"],
  [2, 17, 6, "tunnel"],
  [3, 18, 3, "ridge"],
  [3, 26, 2, "ridge"],
  [4, 11, 9, "tunnel"],
  [5, 5, 2, "ridge"],
  [5, 24, 4, "ridge"],
  [6, 14, 7, "bell"],
  [6, 25, 5, "bell"],
  [8, 18, 2, "ridge"],
  [9, 4, 3, "ridge"],
  [9, 17, 4, "ridge"],
  [10, 10, 5, "bell"],
  [10, 21, 7, "tunnel"],
  [11, 18, 2, "tunnel"],
  [11, 25, 2, "tunnel"],
  [7, 13, 3, "tunnel"],
  [7, 26, 2, "ridge"],
  [12, 8, 3, "tunnel"],
  [12, 25, 2, "ridge"],
  [13, 11, 3, "bell"],
  [13, 25, 4, "bell"],
  [15, 18, 5, "tunnel"],
  [16, 4, 4, "tunnel"],
  [16, 25, 3, "ridge"],
  [17, 16, 5, "bell"],
  [18, 4, 2, "ridge"],
  [19, 11, 2, "tunnel"],
  [20, 18, 4, "bell"],
  [20, 4, 3, "tunnel"],
  [21, 12, 7, "bell"],
  [22, 25, 2, "ridge"],
  [23, 5, 2, "bell"],
  [23, 19, 3, "tunnel"],
  [24, 11, 3, "ridge"],
  [24, 26, 2, "tunnel"],
];

export const tentOn = (pitch: number, night: number) =>
  BOOKED.find(
    ([id, from, nights]) => id === pitch && night >= from && night < from + nights,
  )?.[3] ?? null;
export const isTaken = (pitch: number, night: number) => tentOn(pitch, night) !== null;
export const freeOn = (from: number, nights: number) =>
  PITCHES.filter((pitch) => !nightsOf(from, nights).some((night) => isTaken(pitch.id, night)));

/** Age of the moon as a share of its month: 0 new, 0.5 full. Counted from a known new moon. */
export function moonOn(night: number) {
  // From 6 January 2000, 18:14, to ten in the evening of that June day, universal time 21:00.
  const days = (Date.UTC(2027, 5, night, 21) - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
  return (days / 29.530588) % 1;
}
