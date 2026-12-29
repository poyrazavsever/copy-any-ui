import type { Pose } from "./data";

/*
 * The sleeper is two thickness curves around one spine line: how far the body reaches above it and
 * below it, from inside the head (100) to the feet (1000). The mattress surface is the smooth envelope of
 * everything that presses on it, so it dips where the body is and bridges where it is not.
 */
export const REST = 300;
export const CORE = 398;
export const BASE = 490;
const OFFSET = 100;
const STEP = 10;
const BODY: number[] = [];
for (let x = 100; x <= 1000; x += STEP) BODY.push(x);
const TOP: number[] = [];
for (let x = -120; x <= 1150; x += STEP) TOP.push(x);

type Points = [number, number][];
type Shape = {
  up: Points;
  low: Points;
  /** Height of the spine above the untouched mattress when it lies straight. */
  level: number;
  sink: number;
  /** How the waist moves on a bed that is too firm. */
  arch: number;
  headY: number;
  headR: number;
};

const SHAPES: Record<Pose, Shape> = {
  side: {
    up: [
      [100, 24],
      [140, 29],
      [172, 42],
      [205, 88],
      [240, 124],
      [275, 132],
      [330, 118],
      [390, 90],
      [440, 79],
      [490, 86],
      [545, 105],
      [590, 110],
      [650, 100],
      [720, 78],
      [790, 60],
      [860, 52],
      [930, 34],
      [965, 32],
      [985, 24],
      [1000, 4],
    ],
    low: [
      [100, 24],
      [140, 29],
      [172, 42],
      [205, 82],
      [240, 112],
      [275, 118],
      [330, 106],
      [390, 86],
      [440, 78],
      [490, 84],
      [545, 99],
      [590, 102],
      [650, 92],
      [720, 70],
      [790, 52],
      [860, 46],
      [930, 30],
      [965, 32],
      [985, 24],
      [1000, 4],
    ],
    level: 78,
    sink: 40,
    arch: 31,
    headY: 0,
    headR: 47,
  },
  back: {
    up: [
      [100, 26],
      [140, 32],
      [170, 42],
      [215, 76],
      [280, 104],
      [340, 104],
      [430, 88],
      [500, 88],
      [570, 84],
      [650, 80],
      [730, 68],
      [790, 58],
      [850, 46],
      [920, 34],
      [948, 44],
      [966, 88],
      [980, 104],
      [992, 92],
      [1000, 58],
    ],
    low: [
      [100, 24],
      [140, 26],
      [170, 28],
      [230, 38],
      [300, 42],
      [370, 32],
      [440, 25],
      [500, 34],
      [570, 48],
      [640, 42],
      [720, 34],
      [790, 28],
      [860, 32],
      [930, 24],
      [975, 28],
      [1000, 20],
    ],
    level: 24,
    sink: 22,
    arch: -24,
    headY: -48,
    headR: 55,
  },
  front: {
    up: [
      [100, 24],
      [140, 30],
      [170, 34],
      [230, 46],
      [300, 46],
      [370, 34],
      [440, 26],
      [500, 42],
      [560, 68],
      [610, 66],
      [670, 48],
      [740, 40],
      [800, 34],
      [860, 42],
      [920, 34],
      [965, 30],
      [985, 20],
      [1000, 4],
    ],
    low: [
      [100, 24],
      [140, 32],
      [170, 46],
      [230, 84],
      [300, 100],
      [370, 92],
      [440, 84],
      [500, 82],
      [560, 80],
      [620, 72],
      [700, 58],
      [790, 44],
      [860, 36],
      [930, 26],
      [970, 22],
      [985, 16],
      [1000, 4],
    ],
    level: 74,
    sink: 28,
    arch: -20,
    headY: 6,
    headR: 50,
  },
};

/** Monotone cubic through a handful of points, read at every body sample. */
function sample(points: Points) {
  const n = points.length;
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const m = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1];
    const b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return BODY.map((x) => {
    let i = 0;
    while (i < n - 2 && x > points[i + 1][0]) i++;
    const h = points[i + 1][0] - points[i][0];
    const t = (x - points[i][0]) / h;
    const u = 1 - t;
    return (
      points[i][1] * (1 + 2 * t) * u * u +
      m[i] * h * t * u * u +
      points[i + 1][1] * t * t * (3 - 2 * t) +
      m[i + 1] * h * t * t * -u
    );
  });
}
const CURVES = (["side", "back", "front"] as const).map((id) => ({
  ...SHAPES[id],
  up: sample(SHAPES[id].up),
  low: sample(SHAPES[id].low),
}));

/** side, back, front, build (0 to 3), firmness minus advice, firmness */
export type Vector = [number, number, number, number, number, number];
export const vector = (pose: Pose, weight: number, diff: number, firm: number): Vector => [
  pose === "side" ? 1 : 0,
  pose === "back" ? 1 : 0,
  pose === "front" ? 1 : 0,
  weight,
  diff,
  firm,
];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2));
const r = (n: number) => Math.round(n * 10) / 10;

/** Rounds a run of points with quadratic curves through their midpoints. */
function run(xs: number[], ys: number[], first: "M" | "L") {
  let d = `${first}${r(xs[0] + OFFSET)} ${r(ys[0])}`;
  for (let i = 1; i < xs.length - 1; i++) {
    d += `Q${r(xs[i] + OFFSET)} ${r(ys[i])} ${r((xs[i] + xs[i + 1]) / 2 + OFFSET)} ${r((ys[i] + ys[i + 1]) / 2)}`;
  }
  const last = xs.length - 1;
  return `${d}L${r(xs[last] + OFFSET)} ${r(ys[last])}`;
}

export function draw(v: Vector) {
  const mix = (pick: (c: (typeof CURVES)[number]) => number) =>
    v[0] * pick(CURVES[0]) + v[1] * pick(CURVES[1]) + v[2] * pick(CURVES[2]);
  const build = v[3] - 1;
  const firm = Math.max(0, v[4]);
  const soft = Math.max(0, -v[4]);
  const firmAmount = 1 - Math.exp(-0.6 * firm);
  const softAmount = 1 - Math.exp(-0.6 * soft);

  // Weight shows most at the waist, less at the shoulder, hardly at the ankle.
  const wide = (x: number) =>
    1 + build * (0.035 + 0.075 * bump(x, 450, 130) + 0.03 * bump(x, 600, 120));
  const up = BODY.map((x, i) => mix((c) => c.up[i]) * wide(x));
  const low = BODY.map((x, i) => mix((c) => c.low[i]) * wide(x));

  const level =
    REST -
    mix((c) => c.level) * wide(440) -
    firmAmount * 0.85 * mix((c) => c.sink) +
    softAmount * 10;
  const arch = mix((c) => c.arch);
  const headY = mix((c) => c.headY);
  const spine = BODY.map((x, i) => {
    const torso =
      level +
      firmAmount * arch * bump(x, 440, 95) +
      softAmount * (66 * bump(x, 570, 120) + 12 * bump(x, 270, 80)) +
      headY * 0.5 * (1 - smooth(130, 220, x));
    const legs = REST + 5 + softAmount * 6 - low[i];
    const t = smooth(590, 760, x);
    return torso * (1 - t) + legs * t;
  });

  const top = spine.map((y, i) => y - up[i]);
  const under = spine.map((y, i) => y + low[i]);
  const give = 0.0012 + Math.max(0, 5 - v[5]) * 0.0014;
  const surface = TOP.map((x) => {
    let h = -200;
    for (let i = 0; i < BODY.length; i++) {
      const dx = x - BODY[i];
      const y = under[i] - REST - give * dx * dx;
      if (y > h) h = y;
    }
    return Math.min(CORE - 34, REST - 3 + (h + Math.sqrt(h * h + 64)) / 2);
  });

  const back = [...BODY].reverse();
  const band = (from: (y: number) => number, to: number) =>
    `M-3000 ${r(from(REST - 3))}${run(TOP, surface.map(from), "L")}L4200 ${r(from(REST - 3))}V${to}H-3000Z`;
  const headR = mix((c) => c.headR) * (1 + build * 0.02);
  const head = level + headY;
  const pillowTop = head + headR - 24;
  const neck = BODY.indexOf(140);
  const tail = BODY.indexOf(600);
  return {
    body: `${run(BODY, top, "M")}${run(back, under.reverse(), "L")}Z`,
    spine: run(BODY.slice(neck, tail), spine.slice(neck, tail), "M"),
    straight: `M${140 + OFFSET} ${r(level)}H${590 + OFFSET}`,
    cover: band((y) => y, BASE),
    upper: band((y) => y + 13, BASE),
    lower: band((y) => y + 13 + (CORE - 13 - y) * 0.52, BASE),
    head: { cy: r(head), ry: r(headR) },
    pillow: { y: r(pillowTop), height: r(Math.max(20, REST + 4 - pillowTop)) },
    /** Largest distance of the torso line from straight, for tests and for the reference line. */
    bend: Math.max(...spine.slice(13, 43).map((y) => Math.abs(y - level))),
  };
}
