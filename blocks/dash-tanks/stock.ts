/** Twelve syrups in litres. `use` is litres a day, `lead` is how many days a delivery takes. */
export type Tank = { id: string; name: string; start: number; use: number; lead: number };
export type Order = { tank: string; day: number; arrives: number; litres: number };

export const FULL = 900;
export const LAST = 28;

export const tanks: Tank[] = [
  { id: "elderflower", name: "Elderflower", start: 236, use: 42, lead: 4 },
  { id: "sour-cherry", name: "Sour cherry", start: 610, use: 38, lead: 5 },
  { id: "vanilla", name: "Vanilla", start: 820, use: 24, lead: 6 },
  { id: "blackcurrant", name: "Blackcurrant", start: 455, use: 35, lead: 6 },
  { id: "ginger", name: "Ginger", start: 540, use: 27, lead: 6 },
  { id: "lemon", name: "Lemon", start: 292, use: 44, lead: 4 },
  { id: "quince", name: "Quince", start: 640, use: 16, lead: 9 },
  { id: "blood-orange", name: "Blood orange", start: 700, use: 46, lead: 7 },
  { id: "rhubarb", name: "Rhubarb", start: 318, use: 21, lead: 5 },
  { id: "fig-leaf", name: "Fig leaf", start: 505, use: 14, lead: 8 },
  { id: "mint", name: "Mint", start: 372, use: 31, lead: 3 },
  { id: "cola-nut", name: "Cola nut", start: 760, use: 33, lead: 8 },
];

/**
 * Runs the tank forward from 1 March. Deliveries come in the morning, before anything is used. One
 * simulation feeds the portholes, the headline, the dates and the chart, so they cannot disagree.
 */
export function forecast(t: Tank, orders: Order[]) {
  const mine = orders.filter((o) => o.tank === t.id);
  const morning: number[] = [];
  const before: number[] = [];
  let litres = t.start;
  let empty = -1;
  for (let day = 0; day <= 120; day++) {
    before.push(litres);
    for (const o of mine) if (o.arrives === day) litres = Math.min(FULL, litres + o.litres);
    morning.push(litres);
    if (litres >= t.use) empty = -1;
    else if (empty < 0) empty = day;
    litres = Math.max(0, litres - t.use);
  }
  const last = empty - t.lead;
  return {
    morning,
    before,
    /** The day it runs out for good. */
    empty,
    /** The last day an order still arrives in time. */
    last,
    /** What is in the tank on that day: the line in the porthole. */
    line: last >= 0 ? morning[last] : t.start,
  };
}

const months = ["March", "April", "May", "June", "July"];
const lengths = [31, 30, 31, 30, 31];
const week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Day 0 is Monday 1 March. */
export function date(day: number) {
  let left = day;
  let month = 0;
  while (left >= lengths[month]) left -= lengths[month++];
  const name = week[((day % 7) + 7) % 7];
  return {
    long: `${name} ${left + 1} ${months[month]}`,
    short: `${name.slice(0, 3)} ${left + 1} ${months[month].slice(0, 3)}`,
    tiny: `${left + 1}\u00a0${months[month].slice(0, 3)}`,
  };
}
