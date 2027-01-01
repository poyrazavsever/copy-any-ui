import { LIFTS, type Lift, RUNS, type Run, SPOTS, type Spot } from "./data";

export type Wish = "easiest" | "quickest";
export type Step = ({ kind: "run"; run: Run } | { kind: "lift"; lift: Lift }) & {
  from: Spot;
  to: Spot;
  minutes: number;
  line: Line;
};
export type Line = { d: string; length: number; middle: [number, number] };

const PARTS = 12;

/** A smooth line through all points, and its length. */
export function smooth(points: [number, number][]): Line {
  const all: [number, number][] = [];
  points.forEach((point, index) => {
    const next = points[index + 1];
    if (!next) return;
    const before = points[index - 1] ?? point;
    const after = points[index + 2] ?? next;
    for (let part = 0; part < PARTS; part++) {
      const t = part / PARTS;
      const bend = (axis: 0 | 1) =>
        0.5 *
        (2 * point[axis] +
          (next[axis] - before[axis]) * t +
          (2 * before[axis] - 5 * point[axis] + 4 * next[axis] - after[axis]) * t ** 2 +
          (3 * point[axis] - before[axis] - 3 * next[axis] + after[axis]) * t ** 3);
      all.push([bend(0), bend(1)]);
    }
  });
  const end = points[points.length - 1];
  if (end) all.push(end);
  let length = 0;
  all.forEach((point, index) => {
    const last = all[index - 1];
    if (last) length += Math.hypot(point[0] - last[0], point[1] - last[1]);
  });
  return {
    d: all.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""),
    length,
    middle: all[Math.floor(all.length / 2)] ?? [0, 0],
  };
}

const place = (spot: Spot): [number, number] => [SPOTS[spot].x, SPOTS[spot].y];
export const runLine = (run: Run) => smooth([place(run.from), ...run.bends, place(run.to)]);
export const liftLine = (lift: Lift) => smooth([place(lift.from), place(lift.to)]);

const STEPS: Step[] = [
  ...RUNS.filter((run) => !run.closed).map((run) => ({
    kind: "run" as const,
    run,
    from: run.from,
    to: run.to,
    minutes: run.minutes,
    line: runLine(run),
  })),
  ...LIFTS.map((lift) => ({
    kind: "lift" as const,
    lift,
    from: lift.from,
    to: lift.to,
    minutes: lift.wait + lift.ride,
    line: liftLine(lift),
  })),
];

/** A red run counts as an hour and a black one as three when the way should be easy. */
const HARD = { blue: 0, red: 60, black: 180 };
const costOf = (step: Step, wish: Wish) =>
  step.minutes + (wish === "easiest" && step.kind === "run" ? HARD[step.run.grade] : 0);

/** The best way from one place to another over open runs and lifts. */
export function findWay(from: Spot, to: Spot, wish: Wish): Step[] {
  const best = new Map<Spot, { cost: number; steps: Step[] }>([[from, { cost: 0, steps: [] }]]);
  const open: Spot[] = [from];
  while (open.length > 0) {
    open.sort((a, b) => (best.get(a)?.cost ?? 0) - (best.get(b)?.cost ?? 0));
    const here = open.shift();
    const known = here && best.get(here);
    if (!here || !known) break;
    if (here === to) return known.steps;
    for (const step of STEPS) {
      if (step.from !== here) continue;
      const cost = known.cost + costOf(step, wish);
      if (cost >= (best.get(step.to)?.cost ?? Number.POSITIVE_INFINITY)) continue;
      best.set(step.to, { cost, steps: [...known.steps, step] });
      if (!open.includes(step.to)) open.push(step.to);
    }
  }
  return [];
}

export const minutesOf = (steps: Step[]) => steps.reduce((sum, step) => sum + step.minutes, 0);
