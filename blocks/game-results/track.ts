/* Teacup Hill, seen from above: a closed curve through a few points, measured once. */

export const TRACK = { w: 560, h: 304 };

const points: [number, number][] = [
  [214, 262],
  [130, 258],
  [62, 214],
  [50, 126],
  [104, 56],
  [198, 44],
  [262, 88],
  [330, 114],
  [388, 72],
  [462, 46],
  [516, 104],
  [496, 172],
  [418, 180],
  [362, 214],
  [306, 256],
];

const STEPS = 480;

function curve() {
  const raw: [number, number][] = [];
  const at = (i: number) => points[(i + points.length) % points.length];
  for (let i = 0; i < points.length; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < 40; j++) {
      const t = j / 40;
      const f = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      raw.push([f(0), f(1)]);
    }
  }
  raw.push(raw[0]);
  const far = [0];
  for (let i = 1; i < raw.length; i++)
    far.push(far[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const all = far[far.length - 1];
  // The same curve again in even steps.
  const even: [number, number][] = [];
  let k = 0;
  for (let i = 0; i < STEPS; i++) {
    const want = (i / STEPS) * all;
    while (far[k + 1] < want) k++;
    const t = (want - far[k]) / (far[k + 1] - far[k] || 1);
    even.push([
      raw[k][0] + (raw[k + 1][0] - raw[k][0]) * t,
      raw[k][1] + (raw[k + 1][1] - raw[k][1]) * t,
    ]);
  }
  return even;
}

const even = curve();
const wrap = (i: number) => ((i % STEPS) + STEPS) % STEPS;

export interface Spot {
  x: number;
  y: number;
  /** Direction in degrees. */
  turn: number;
}

/** A place on the track, `part` of a lap from the line and `side` units off the middle. */
export function spot(part: number, side = 0): Spot {
  const f = wrap(part * STEPS);
  const i = Math.floor(f);
  const [ax, ay] = even[i];
  const [bx, by] = even[wrap(i + 1)];
  const [px, py] = even[wrap(i - 3)];
  const [nx, ny] = even[wrap(i + 4)];
  const t = f - i;
  const a = Math.atan2(ny - py, nx - px);
  return {
    x: ax + (bx - ax) * t - Math.sin(a) * side,
    y: ay + (by - ay) * t + Math.cos(a) * side,
    turn: (a * 180) / Math.PI,
  };
}

/** The part of a lap nearest to a point. */
export function nearest(x: number, y: number) {
  let found = 0;
  let least = Number.POSITIVE_INFINITY;
  even.forEach(([ex, ey], i) => {
    const d = (ex - x) ** 2 + (ey - y) ** 2;
    if (d < least) {
      least = d;
      found = i;
    }
  });
  return { part: found / STEPS, off: Math.sqrt(least) };
}

export const trackPath = `M${even
  .filter((_, i) => i % 4 === 0)
  .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
  .join("L")}Z`;

/** Time needed up to each step of the lap, 0 to 1: the tighter the bend, the slower the car. */
export const LAP_SHAPE = (() => {
  const slow = even.map((_, i) => {
    const a = spot((i - 6) / STEPS).turn;
    const b = spot((i + 6) / STEPS).turn;
    const bend = Math.abs(((b - a + 540) % 360) - 180);
    return 1 + Math.min(1.1, bend / 26);
  });
  const soft = slow.map((_, i) => {
    let v = 0;
    for (let j = -14; j <= 14; j++) v += slow[wrap(i + j)];
    return v / 29;
  });
  const out = [0];
  for (const v of soft) out.push(out[out.length - 1] + v);
  const all = out[out.length - 1];
  return out.map((v) => v / all);
})();
