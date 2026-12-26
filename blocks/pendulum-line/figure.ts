// Two damped pendulums. Each one swings in an ellipse, the pen sits where the two swings add up.

export type Interval = {
  id: string;
  name: string;
  /** Frequencies, the slow string first: 2:3 is a fifth. */
  low: number;
  high: number;
  /** How many slow swings until everything hangs still. */
  swings: number;
};

export const intervals: Interval[] = [
  { id: "octave", name: "Octave", low: 1, high: 2, swings: 36 },
  { id: "fifth", name: "Fifth", low: 2, high: 3, swings: 52 },
  { id: "fourth", name: "Fourth", low: 3, high: 4, swings: 66 },
  { id: "third", name: "Third", low: 4, high: 5, swings: 80 },
];

/** Where a pendulum was let go (in radii of the drawing) and how round it swings, -1 to 1. */
export type Pull = { x: number; y: number; round: number };
export type Launch = { interval: number; a: Pull; b: Pull };

export const firstLaunch: Launch = {
  interval: 1,
  a: { x: 0.56, y: -0.26, round: 0.92 },
  b: { x: 0.31, y: -0.13, round: -0.9 },
};

/** Air takes a share of every swing and the pivot takes a fixed amount, so the swing really ends. */
export function swingLeft(u: number) {
  const drag = 0.8;
  const pivot = 1 / (Math.exp(drag) - 1);
  return Math.max(0, (1 + pivot) * Math.exp(-drag * u) - pivot);
}

/** A longer pendulum is slower: the length goes with one over the frequency squared. */
export const shortLength = (v: Interval) => (v.low / v.high) ** 2;

/** One string is a hair off its true ratio. That beat is what fans the line out. */
const fan = 0.13;

export type Place = { x: number; y: number; ax: number; ay: number; bx: number; by: number };

function swing(p: Pull, phase: number, left: number): [number, number] {
  const c = Math.cos(phase) * left;
  const n = Math.sin(phase) * left * p.round;
  return [p.x * c - p.y * n, p.y * c + p.x * n];
}

/** Position after `t` slow swings. */
export function place(l: Launch, t: number): Place {
  const v = intervals[l.interval];
  const left = 0.035 + 0.965 * swingLeft(t / v.swings);
  const w = 2 * Math.PI * t;
  const [ax, ay] = swing(l.a, w, left);
  const [bx, by] = swing(l.b, w * (v.high / v.low) * (1 + (fan * v.low) / v.swings), left);
  return { x: ax + bx, y: ay + by, ax, ay, bx, by };
}

/** The fastest the pen can go in this launch, per slow swing. */
export function topSpeed(l: Launch) {
  const v = intervals[l.interval];
  return (
    2 * Math.PI * (Math.hypot(l.a.x, l.a.y) + (Math.hypot(l.b.x, l.b.y) * v.high) / v.low) || 1
  );
}

/** Slow ink runs wide, quick ink runs thin. Units: thousandths of the drawing's width. */
export const inkWidth = (speed: number) => 2.75 - 1.95 * Math.min(1, speed) ** 0.65;

/** The line as path data in a 4000 unit square, sorted into three widths. */
export function paths(l: Launch, until = 1, perSwing = 64) {
  const v = intervals[l.interval];
  const top = topSpeed(l);
  const out = ["", "", ""];
  const n = Math.round(v.swings * perSwing * until);
  let last = place(l, 0);
  let px = Math.round(2000 + last.x * 2000);
  let py = Math.round(2000 + last.y * 2000);
  let pen = -1;
  for (let i = 1; i <= n; i++) {
    const now = place(l, i / perSwing);
    const speed = (Math.hypot(now.x - last.x, now.y - last.y) * perSwing) / top;
    const k = speed > 0.55 ? 0 : speed > 0.25 ? 1 : 2;
    const x = Math.round(2000 + now.x * 2000);
    const y = Math.round(2000 + now.y * 2000);
    if (k !== pen) out[k] += `M${px} ${py}l`;
    else out[k] += " ";
    out[k] += `${x - px} ${y - py}`;
    pen = k;
    px = x;
    py = y;
    last = now;
  }
  return out.map((d, k) => ({ d, width: 4 * inkWidth([0.75, 0.4, 0.14][k]) }));
}
