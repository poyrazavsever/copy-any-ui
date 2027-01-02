export type Kind = "group" | "private" | "lead";
export type Level = "first" | "trot" | "canter" | "hill";
export type Filter = "all" | Level | "private" | "lead";

/** Ten lessons cost what nine cost one by one. */
export const PAID_OF_TEN = 9;
export const MOST_RIDERS = 4;

export const KINDS: Record<Kind, { name: string; minutes: number; price: number; note: string }> = {
  group: { name: "Group hour", minutes: 60, price: 36, note: "Up to four riders of one level" },
  private: { name: "Private lesson", minutes: 45, price: 54, note: "You, a horse and a teacher" },
  lead: { name: "Lead rein", minutes: 30, price: 22, note: "Children of 4 to 8, led by hand" },
};

export const LEVELS: Record<Level, { name: string; horse: string; line: string; next: string }> = {
  first: {
    name: "First hour",
    horse: "Marlow",
    line: "We start on the ground, then walk. Nobody lets go of the rein until you say so.",
    next: "Rising to the trot comes after a handful of lessons. Some people take longer, and that is fine.",
  },
  trot: {
    name: "Walk and trot",
    horse: "Conker",
    line: "You sit well at a walk. Now we find the rhythm of the trot and steer through it.",
    next: "When you can rise without holding on, we talk about cantering.",
  },
  canter: {
    name: "First canter",
    horse: "Juniper",
    line: "Your trot is your own. We canter one long side at a time, in the closed arena.",
    next: "Once you canter both ways in balance, the hill is waiting.",
  },
  hill: {
    name: "Over the hill",
    horse: "Atlas",
    line: "You canter in balance. Come out with us along the ridge, in a small group.",
    next: "The first ride out always goes at the pace of the quietest rider.",
  },
};

export const FILTERS: { id: Filter; name: string }[] = [
  { id: "all", name: "Everything" },
  { id: "first", name: "First hour" },
  { id: "trot", name: "Walk and trot" },
  { id: "canter", name: "First canter" },
  { id: "hill", name: "Over the hill" },
  { id: "private", name: "Private" },
  { id: "lead", name: "Lead rein" },
];

export type Slot = { id: string; time: string; what: Exclude<Filter, "all">; free: number };

/** The yard rests on Mondays. */
export const WEEK: { day: string; date: string; slots: Slot[] }[] = [
  {
    day: "Tuesday",
    date: "13 April",
    slots: [
      { id: "tu1", time: "16:30", what: "lead", free: 2 },
      { id: "tu2", time: "17:30", what: "first", free: 3 },
      { id: "tu3", time: "18:45", what: "trot", free: 2 },
    ],
  },
  {
    day: "Wednesday",
    date: "14 April",
    slots: [
      { id: "we1", time: "10:00", what: "first", free: 4 },
      { id: "we2", time: "16:30", what: "lead", free: 1 },
      { id: "we3", time: "18:00", what: "private", free: 1 },
    ],
  },
  {
    day: "Thursday",
    date: "15 April",
    slots: [
      { id: "th1", time: "16:30", what: "lead", free: 0 },
      { id: "th2", time: "17:30", what: "trot", free: 4 },
      { id: "th3", time: "18:45", what: "canter", free: 3 },
    ],
  },
  {
    day: "Friday",
    date: "16 April",
    slots: [
      { id: "fr1", time: "10:00", what: "private", free: 1 },
      { id: "fr2", time: "17:30", what: "first", free: 1 },
      { id: "fr3", time: "18:45", what: "hill", free: 2 },
    ],
  },
  {
    day: "Saturday",
    date: "17 April",
    slots: [
      { id: "sa1", time: "09:00", what: "first", free: 2 },
      { id: "sa2", time: "10:15", what: "trot", free: 0 },
      { id: "sa3", time: "11:30", what: "canter", free: 2 },
      { id: "sa4", time: "13:30", what: "lead", free: 3 },
      { id: "sa5", time: "14:15", what: "private", free: 1 },
    ],
  },
  {
    day: "Sunday",
    date: "18 April",
    slots: [
      { id: "su1", time: "09:00", what: "hill", free: 4 },
      { id: "su2", time: "10:15", what: "first", free: 4 },
      { id: "su3", time: "11:30", what: "canter", free: 1 },
    ],
  },
];

export const kindOf = (what: Slot["what"]): Kind =>
  what === "private" || what === "lead" ? what : "group";
export const slotName = (what: Slot["what"]) =>
  what === "private" || what === "lead" ? KINDS[what].name : LEVELS[what].name;

export function priceFor(kind: Kind, ten: boolean, riders: number) {
  const { price } = KINDS[kind];
  const each = ten ? price * PAID_OF_TEN : price;
  const total = each * riders;
  return {
    each,
    total,
    perLesson: ten ? each / 10 : each,
    saved: ten ? price * 10 * riders - total : 0,
  };
}

/** £324, £32.40, £1,296 */
export const pounds = (n: number) =>
  `£${n.toLocaleString("en-GB", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
