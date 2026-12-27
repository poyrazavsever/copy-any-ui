/* Repairs, prices in pounds and the symptoms that lead to them. The list and the estimate share it. */

export const kinds = [
  { id: "hand", name: "Hand-wound" },
  { id: "auto", name: "Automatic" },
  { id: "chrono", name: "Chronograph" },
  { id: "quartz", name: "Quartz" },
] as const;
export type Kind = (typeof kinds)[number]["id"];

type Price = Record<Kind, number | null>;
export const jobs = {
  service: {
    name: "Full service",
    what: "Taken apart, cleaned, oiled, regulated, tested for seven days",
    price: { hand: 165, auto: 195, chrono: 340, quartz: 90 } as Price,
    weeks: 4,
  },
  staff: {
    name: "New balance staff",
    what: "The thin arbor that breaks when a watch is dropped",
    price: { hand: 120, auto: 130, chrono: 150, quartz: null } as Price,
    weeks: 3,
  },
  spring: {
    name: "New mainspring",
    what: "Fitted, greased and checked for a full day’s run",
    price: { hand: 85, auto: 95, chrono: 115, quartz: null } as Price,
    weeks: 2,
  },
  crown: {
    name: "Crown and stem",
    what: "Cut to length, with a new seal",
    price: { hand: 55, auto: 60, chrono: 70, quartz: 45 } as Price,
    weeks: 2,
  },
  glass: {
    name: "New glass",
    what: "Acrylic or mineral, pressed in and cleaned",
    price: { hand: 48, auto: 48, chrono: 48, quartz: 48 } as Price,
    weeks: 1,
  },
  regulate: {
    name: "Regulate",
    what: "Demagnetised and set to the second in five positions",
    price: { hand: 45, auto: 45, chrono: 60, quartz: null } as Price,
    weeks: 1,
  },
  hands: {
    name: "Refit the hands",
    what: "Tightened, levelled and lined up with the dial",
    price: { hand: 25, auto: 25, chrono: 40, quartz: 25 } as Price,
    weeks: 1,
  },
  battery: {
    name: "Battery and seals",
    what: "While you wait, with a pressure test",
    price: { hand: null, auto: null, chrono: null, quartz: 18 } as Price,
    weeks: 0,
  },
};
export type Job = keyof typeof jobs;

/** What a full service already contains. */
const covered: Job[] = ["spring", "regulate", "hands"];

type Symptom = {
  id: string;
  name: string;
  cause: string;
  /** Layer of the movement to look at. */
  layer: number;
  job: Job;
  quartz?: { cause: string; layer: number; job: Job };
};

export const symptoms: Symptom[] = [
  {
    id: "stopped",
    name: "It has stopped",
    cause: "Dry oil in the going train, most likely.",
    layer: 2,
    job: "service",
    quartz: { cause: "The battery, nine times in ten here.", layer: 1, job: "battery" },
  },
  {
    id: "overnight",
    name: "It dies overnight",
    cause: "The mainspring is tired and no longer lasts the night.",
    layer: 1,
    job: "spring",
    quartz: { cause: "A battery close to its end.", layer: 1, job: "battery" },
  },
  {
    id: "fast",
    name: "It gains minutes a day",
    cause: "Coils of the hairspring stick together, often after a magnet.",
    layer: 5,
    job: "regulate",
    quartz: { cause: "Rare in a quartz watch. We open and clean it.", layer: 5, job: "service" },
  },
  {
    id: "slow",
    name: "It loses time",
    cause: "Old oil drags on the wheels and the balance swings too short.",
    layer: 2,
    job: "service",
  },
  {
    id: "dropped",
    name: "It was dropped",
    cause: "A bent or broken balance staff.",
    layer: 5,
    job: "staff",
    quartz: { cause: "A gear out of its bearing.", layer: 2, job: "service" },
  },
  {
    id: "crown",
    name: "The crown came off",
    cause: "The stem has rusted through, or the thread is worn.",
    layer: 0,
    job: "crown",
  },
  {
    id: "hands",
    name: "The hands catch",
    cause: "A loose fit on the motion work lets them touch.",
    layer: 9,
    job: "hands",
  },
  {
    id: "glass",
    name: "The glass is cracked",
    cause: "Splinters may lie on the dial, so stop winding it.",
    layer: 8,
    job: "glass",
  },
];

export const diagnosis = (id: string, kind: Kind) => {
  const s = symptoms.find((x) => x.id === id) ?? symptoms[0];
  return kind === "quartz" && s.quartz ? { ...s, ...s.quartz } : s;
};

export type Line = { job: Job; price: number; included: boolean };

/** Each job once; whatever a full service contains costs nothing on top of it. */
export function estimate(ids: string[], kind: Kind) {
  const wanted = [...new Set(ids.map((id) => diagnosis(id, kind).job))];
  const service = wanted.includes("service");
  const lines: Line[] = wanted.map((job) => {
    const included = service && covered.includes(job);
    return { job, included, price: included ? 0 : (jobs[job].price[kind] ?? 0) };
  });
  return {
    lines,
    total: lines.reduce((sum, l) => sum + l.price, 0),
    weeks: Math.max(0, ...lines.map((l) => jobs[l.job].weeks)),
  };
}

export const weeksText = (n: number) => (n === 0 ? "Same day" : n === 1 ? "1 week" : `${n} weeks`);
