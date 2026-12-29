export type Damage = "scratch" | "dent" | "crack";
export type Mark = { id: string; damage: Damage };
/** Pounds from, pounds to, days in the shop. */
type Job = [number, number, number];
type Table = Partial<Record<Damage, Job>>;

export const DAMAGES: { id: Damage; label: string }[] = [
  { id: "scratch", label: "Scratch" },
  { id: "dent", label: "Dent" },
  { id: "crack", label: "Crack" },
];

const wing: Table = { scratch: [170, 260, 1], dent: [240, 390, 2], crack: [380, 560, 3] };
const door: Table = { scratch: [190, 290, 1], dent: [260, 440, 2], crack: [420, 640, 3] };
const rearWing: Table = { scratch: [220, 340, 2], dent: [320, 540, 3], crack: [520, 820, 4] };
const sill: Table = { scratch: [150, 230, 1], dent: [240, 420, 2], crack: [440, 700, 4] };
const bumper: Table = { scratch: [160, 250, 1], dent: [190, 310, 1], crack: [230, 390, 2] };
const lamp: Table = { scratch: [60, 90, 1], crack: [220, 480, 1] };

export const PANELS: Record<string, { name: string; jobs: Table }> = {
  "left-wing": { name: "Left front wing", jobs: wing },
  "left-front-door": { name: "Left front door", jobs: door },
  "left-rear-door": { name: "Left rear door", jobs: door },
  "left-rear-wing": { name: "Left rear wing", jobs: rearWing },
  "left-sill": { name: "Left sill", jobs: sill },
  "right-wing": { name: "Right front wing", jobs: wing },
  "right-front-door": { name: "Right front door", jobs: door },
  "right-rear-door": { name: "Right rear door", jobs: door },
  "right-rear-wing": { name: "Right rear wing", jobs: rearWing },
  "right-sill": { name: "Right sill", jobs: sill },
  bonnet: {
    name: "Bonnet",
    jobs: { scratch: [240, 360, 2], dent: [300, 520, 2], crack: [460, 720, 3] },
  },
  roof: {
    name: "Roof",
    jobs: { scratch: [260, 390, 2], dent: [340, 600, 3], crack: [540, 860, 4] },
  },
  boot: {
    name: "Boot lid",
    jobs: { scratch: [200, 310, 1], dent: [270, 460, 2], crack: [430, 660, 3] },
  },
  "front-bumper": { name: "Front bumper", jobs: bumper },
  "rear-bumper": { name: "Rear bumper", jobs: bumper },
  "left-headlamp": { name: "Left headlamp", jobs: lamp },
  "right-headlamp": { name: "Right headlamp", jobs: lamp },
  "left-tail-lamp": { name: "Left tail lamp", jobs: lamp },
  "right-tail-lamp": { name: "Right tail lamp", jobs: lamp },
};

export const START: Mark[] = [
  { id: "left-rear-wing", damage: "dent" },
  { id: "rear-bumper", damage: "scratch" },
];

export const jobOf = (mark: Mark): Job => PANELS[mark.id].jobs[mark.damage] ?? [0, 0, 0];

/** Panels share the spray booth: the longest job, plus a day for every two further panels. */
export function estimate(marks: Mark[]) {
  const jobs = marks.map(jobOf);
  return {
    low: jobs.reduce((sum, job) => sum + job[0], 0),
    high: jobs.reduce((sum, job) => sum + job[1], 0),
    days: jobs.length
      ? Math.max(...jobs.map((job) => job[2])) + Math.ceil((jobs.length - 1) / 2)
      : 0,
  };
}

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
export const range = (low: number, high: number) => `${pounds(low)} to ${pounds(high)}`;
export const dayCount = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** What a claim could pay once the excess is taken off, in words. */
export function verdict(low: number, high: number, excess: number) {
  if (!high) return { title: "Nothing marked yet", text: "Tap a panel and we compare." };
  if (high <= excess)
    return {
      title: "Pay it yourself",
      text: "The repair costs no more than your excess, so a claim would pay nothing.",
    };
  if (low <= excess)
    return {
      title: "Probably not worth a claim",
      text: `A claim would pay ${pounds(high - excess)} at most, and may cost you some no-claims discount.`,
    };
  return {
    title: "Worth asking your insurer",
    text: `A claim could pay ${range(low - excess, high - excess)}. Ask first what it does to your no-claims discount.`,
  };
}
