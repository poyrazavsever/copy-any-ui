// The plan and its rules. Days are working days counted from Monday 20 May; day 19 is Friday 14 June.
export const DAYS = 25;
export const GOAL = 19;

export type Person = "Sena" | "Bastian" | "Lucía" | "Femke";
export const people: Person[] = ["Sena", "Bastian", "Lucía", "Femke"];

export type Job = {
  id: string;
  name: string;
  who: Person;
  /** first day in the plan */
  start: number;
  /** working days it takes */
  days: number;
  /** jobs that must be finished first */
  after: string[];
  /** last day it may end on without being late */
  due: number;
};

export const jobs: Job[] = [
  { id: "measure", name: "Measure the hall", who: "Sena", start: 0, days: 3, after: [], due: 3 },
  { id: "plan", name: "Floor plan", who: "Bastian", start: 3, days: 4, after: ["measure"], due: 7 },
  {
    id: "order",
    name: "Order the racks",
    who: "Lucía",
    start: 7,
    days: 2,
    after: ["plan"],
    due: 11,
  },
  {
    id: "power",
    name: "Power and lights",
    who: "Bastian",
    start: 7,
    days: 5,
    after: ["plan"],
    due: 12,
  },
  { id: "paint", name: "Paint", who: "Sena", start: 12, days: 3, after: ["power"], due: 15 },
  {
    id: "racks",
    name: "Put up the racks",
    who: "Lucía",
    start: 15,
    days: 2,
    after: ["order", "paint"],
    due: 17,
  },
  { id: "papers", name: "Insurance papers", who: "Lucía", start: 13, days: 3, after: [], due: 17 },
  {
    id: "move",
    name: "Move the machines",
    who: "Bastian",
    start: 17,
    days: 2,
    after: ["racks", "papers"],
    due: 18,
  },
  { id: "tell", name: "Tell the customers", who: "Femke", start: 10, days: 4, after: [], due: 16 },
  {
    id: "open",
    name: "First day in the hall",
    who: "Sena",
    start: 19,
    days: 1,
    after: ["move", "tell"],
    due: 19,
  },
];

export type Placed = Job & { from: number; to: number; late: boolean; depth: number };
export type Wish = Record<string, number>;

/** Every job starts where you put it, or later if a job before it is not finished yet. */
export function place(wish: Wish): Placed[] {
  const done = new Map<string, Placed>();
  const visit = (j: Job): Placed => {
    const known = done.get(j.id);
    if (known) return known;
    const before = j.after.map((id) => visit(jobs.find((x) => x.id === id) as Job));
    const free = Math.max(0, ...before.map((b) => b.to + 1));
    const from = Math.max(wish[j.id] ?? j.start, free);
    const to = from + j.days - 1;
    const p = {
      ...j,
      from,
      to,
      late: to > j.due,
      depth: before.length ? Math.max(...before.map((b) => b.depth)) + 1 : 0,
    };
    done.set(j.id, p);
    return p;
  };
  return jobs.map(visit);
}

export const end = (plan: Placed[]) => Math.max(...plan.map((p) => p.to));

/** Move one job to a day. It cannot start before the jobs it waits for, nor push the end off the page. */
export function move(wish: Wish, id: string, day: number): Wish {
  const plan = place(wish);
  const job = plan.find((p) => p.id === id);
  if (!job) return wish;
  const free = Math.max(0, ...job.after.map((a) => (plan.find((p) => p.id === a)?.to ?? -1) + 1));
  let to = Math.max(free, Math.round(day));
  while (to > free && end(place({ ...wish, [id]: to })) > DAYS - 1) to--;
  return { ...wish, [id]: to };
}

const names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const weekday = (day: number) => names[day % 5];
export const date = (day: number) => {
  const n = 20 + Math.floor(day / 5) * 7 + (day % 5);
  return n > 31 ? `${n - 31} June` : `${n} May`;
};
export const short = (day: number) => `${weekday(day).slice(0, 3)} ${date(day)}`;

/** How many jobs a person has on each day. */
export const load = (plan: Placed[], who: Person) =>
  Array.from(
    { length: DAYS },
    (_, d) => plan.filter((p) => p.who === who && p.from <= d && d <= p.to).length,
  );
