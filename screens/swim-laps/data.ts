/** Everything here is sample data: put your own pool and sessions in its place. */
export type Part = {
  id: string;
  name: string;
  stroke: string;
  how: string;
  lengths: number;
  /** About how long one length takes, in seconds. Only used for the guess on the plan. */
  each: number;
};

/** One length of the pool, in metres. */
export const POOL = 25;
export const PLAN: Part[] = [
  { id: "warm", name: "Warm up", stroke: "Freestyle", how: "loose and long", lengths: 8, each: 32 },
  {
    id: "kick",
    name: "Kick",
    stroke: "Backstroke legs",
    how: "hands at your side",
    lengths: 8,
    each: 38,
  },
  {
    id: "main",
    name: "Main",
    stroke: "Freestyle",
    how: "steady breaths",
    lengths: 24,
    each: 27,
  },
  { id: "easy", name: "Easy", stroke: "Breaststroke", how: "slow down", lengths: 8, each: 36 },
];
export type Last = { when: string; metres: number; seconds: number };
export const LAST: Last = { when: "Friday", metres: 1000, seconds: 1310 };
export const NOTE = "Breathing felt right from the third hundred on.";

/** Seconds on the clock at the end of each length. This is all a swim is; the rest is worked out. */
export type Swim = number[];

const WOBBLE = [0, 1, -1, 1, 0, -1, 0];
/** A finished sample swim through the whole plan. */
export const SWUM: Swim = PLAN.flatMap((part) =>
  Array.from({ length: part.lengths }, () => part.each),
).reduce<Swim>((all, each, index) => {
  all.push((all[index - 1] ?? 0) + each + (WOBBLE[index % WOBBLE.length] ?? 0));
  return all;
}, []);
/** Where you are when the pool page is opened on its own. */
export const HALFWAY = 21;

export const total = (plan: Part[]) => plan.reduce((sum, part) => sum + part.lengths, 0);
export const guess = (plan: Part[]) =>
  Math.round(plan.reduce((sum, part) => sum + part.lengths * part.each, 0) / 60);
export const metres = (lengths: number) => (lengths * POOL).toLocaleString("en-GB");
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
/** Time for a hundred metres at this speed. */
export const pace = (seconds: number, lengths: number) =>
  clock(Math.round((seconds / (lengths * POOL)) * 100));

/** The part you are in after this many lengths, and how far into it. */
export function whereAt(plan: Part[], done: number) {
  let before = 0;
  for (const part of plan) {
    if (done < before + part.lengths) return { part, done: done - before };
    before += part.lengths;
  }
  return null;
}

/** What was swum of each part, with its own time. Lengths past the plan count with the last part. */
export function byPart(plan: Part[], swim: Swim) {
  let from = 0;
  return plan
    .map((part, index) => {
      const to =
        index === plan.length - 1 ? swim.length : Math.min(from + part.lengths, swim.length);
      const seconds = (swim[to - 1] ?? 0) - (swim[from - 1] ?? 0);
      const row = { part, lengths: to - from, seconds };
      from = to;
      return row;
    })
    .filter((row) => row.lengths > 0);
}

/** Seconds for each full hundred metres. */
export function hundreds(swim: Swim) {
  const step = 100 / POOL;
  const all: number[] = [];
  for (let end = step; end <= swim.length; end += step)
    all.push((swim[end - 1] ?? 0) - (swim[end - step - 1] ?? 0));
  return all;
}
