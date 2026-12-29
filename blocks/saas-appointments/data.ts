export const SERVICES = {
  cut: { name: "Dry cut", len: 45, pay: 38 },
  blow: { name: "Blow-dry", len: 45, pay: 32 },
  both: { name: "Cut and blow-dry", len: 60, pay: 52 },
  gloss: { name: "Gloss and cut", len: 75, pay: 64 },
  roots: { name: "Root colour", len: 90, pay: 84 },
  full: { name: "Full colour", len: 120, pay: 118 },
} as const;

export type ServiceId = keyof typeof SERVICES;

export const STAFF = ["Solveig", "Renzo"] as const;

/** The salon is open from 9:00 to 17:00. Every time is in minutes after midnight. */
export const OPEN = 9 * 60;
export const CLOSE = 17 * 60;
export const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

export type Visit = {
  id: string;
  name: string;
  service: ServiceId;
  staff: number;
  at: number;
  fromList?: boolean;
};

export type Person = { id: string; name: string; service: ServiceId; since: string };

export type Gap = { id: string; staff: number; at: number; len: number; nobody?: boolean };

const visit = (name: string, service: ServiceId, staff: number, at: number): Visit => ({
  id: name.toLowerCase(),
  name,
  service,
  staff,
  at,
});

/** Friday 11 June, fully booked. */
export const DAY: Visit[] = [
  visit("Aylin", "both", 0, 540),
  visit("Odile", "roots", 0, 600),
  visit("Goran", "cut", 0, 690),
  visit("Sunniva", "full", 0, 780),
  visit("Paavo", "both", 0, 900),
  visit("Rosalind", "blow", 0, 960),
  visit("Bram", "cut", 1, 540),
  visit("Yusra", "gloss", 1, 585),
  visit("Matteus", "both", 1, 660),
  visit("Dagny", "cut", 1, 720),
  visit("Leocadia", "roots", 1, 810),
  visit("Lupe", "blow", 1, 900),
  visit("Eamon", "gloss", 1, 945),
];

export const LUNCH = [
  { staff: 0, at: 735, len: 45 },
  { staff: 1, at: 765, len: 45 },
];

export const WAITING: Person[] = [
  { id: "noor", name: "Noor", service: "roots", since: "Monday" },
  { id: "tariq", name: "Tariq", service: "cut", since: "Tuesday" },
  { id: "hyejin", name: "Hye-jin", service: "both", since: "Tuesday" },
  { id: "casimir", name: "Casimir", service: "gloss", since: "Wednesday" },
  { id: "farah", name: "Farah", service: "blow", since: "Thursday" },
];

/** The longest visit that fits goes first. With equal length, whoever has waited longest. */
export function nextFor(list: Person[], len: number): Person | undefined {
  let best: Person | undefined;
  for (const p of list) {
    const need = SERVICES[p.service].len;
    if (need <= len && (!best || need > SERVICES[best.service].len)) best = p;
  }
  return best;
}

export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
