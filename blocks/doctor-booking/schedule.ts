import { DOCTORS, type Doctor, type Mode, type Person, type Reason } from "./data";

export type Slot = { day: number; start: number; doctor: string };

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
export const keyOf = (v: { day: number; start: number }) => `${v.day}-${v.start}`;

export const canSee = (d: Doctor, person: Person, mode: Mode) =>
  (person === "me" || d.children) && d.modes.includes(mode);

/** Visits start on the hour and the half hour, wherever the whole visit still fits. */
export const slotsFor = (reason: Reason, person: Person, mode: Mode, doctor: string): Slot[] => {
  const found = new Map<string, Slot>();
  for (const d of DOCTORS) {
    if ((doctor !== "any" && doctor !== d.id) || !canSee(d, person, mode)) continue;
    d.free.forEach((text, day) => {
      for (const range of text.split(" ").filter(Boolean)) {
        const [from, to] = range.split("-").map(minutes);
        for (let start = from; start + reason.minutes <= to; start += 30) {
          const slot = { day, start, doctor: d.id };
          if (!found.has(keyOf(slot))) found.set(keyOf(slot), slot);
        }
      }
    });
  }
  return [...found.values()].sort((a, b) => a.day - b.day || a.start - b.start);
};

/** Reads 4/9/1988, 4.9.1988 or 4 9 1988. Returns the age on the day of the visit. */
export const ageOn = (born: string, visit: string): number | null => {
  const m = born.trim().match(/^(\d{1,2})[ ./-](\d{1,2})[ ./-](\d{4})$/);
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  const [vy, vm, vd] = visit.split("-").map(Number);
  const age = vy - y - (vm < mo || (vm === mo && vd < d) ? 1 : 0);
  return age >= 0 && age < 120 ? age : null;
};
