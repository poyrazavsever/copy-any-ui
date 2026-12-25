/**
 * The four letters of the name, drawn with a ruler and a compass in a square from -50 to 50. None of
 * them has a hole, so each is one closed line and any of them can bend into any other.
 */
type Point = [number, number];

/** Part of an ellipse, in degrees; 0 is right, 90 is down. */
const bow = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Point[] => {
  const n = Math.ceil(Math.abs(to - from) / 2.5);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
};

const F: Point[] = [
  [-36, -50],
  [35, -50],
  [35, -29],
  [-13, -29],
  [-13, -9],
  [28, -9],
  [28, 12],
  [-13, 12],
  [-13, 50],
  [-36, 50],
];
const U: Point[] = [
  [-41, -50],
  [-18, -50],
  ...bow(0, 11, 18, 19, 180, 0),
  [18, -50],
  [41, -50],
  ...bow(0, 10, 41, 41.5, 0, 180),
];
const G: Point[] = [
  ...bow(0, 0, 46, 51.5, -28, -355),
  [46, -5],
  [3, -5],
  [3, 14.5],
  ...bow(0, 0, 23, 30.5, 28.4, 330),
];
const E: Point[] = [
  [-36, -50],
  [36, -50],
  [36, -29],
  [-13, -29],
  [-13, -10.5],
  [31, -10.5],
  [31, 10.5],
  [-13, 10.5],
  [-13, 29],
  [36, 29],
  [36, 50],
  [-36, 50],
];

const turned = (p: Point[], deg: number): Point[] => {
  const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  return p.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
const area = (p: Point[]) =>
  p.reduce((n, [x, y], i) => {
    const q = p[(i + 1) % p.length];
    return n + x * q[1] - q[0] * y;
  }, 0);

/** The share of the outline at which every corner lies. */
const shares = (p: Point[]) => {
  const long = p.map(([x, y], i) => {
    const q = p[(i + 1) % p.length];
    return Math.hypot(q[0] - x, q[1] - y);
  });
  const all = long.reduce((a, b) => a + b, 0);
  let sum = 0;
  return long.map((l) => {
    const at = sum / all;
    sum += l;
    return at;
  });
};
const walk = (p: Point[], at: number[], t: number): Point => {
  const k = ((t % 1) + 1) % 1;
  let i = at.length - 1;
  while (i > 0 && at[i] > k) i--;
  const [a, b] = [p[i], p[(i + 1) % p.length]];
  const end = i === at.length - 1 ? 1 : at[i + 1];
  const f = end === at[i] ? 0 : (k - at[i]) / (end - at[i]);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};

/**
 * Pairs the outlines of two neighbours. Half-way through the turn both stand at 45 degrees; the pairs
 * are chosen there: points should be close and their edges should run the same way. Every corner of
 * both letters is kept.
 */
const N = 96;
const TWIST = 700;
function pair(from: Point[], to: Point[]) {
  const [a, b] = [shares(from), shares(to)];
  const dots = (p: Point[], at: number[]) =>
    Array.from({ length: N }, (_, i) => {
      const [[x, y], [u, v]] = [walk(p, at, (i - 0.4) / N), walk(p, at, (i + 0.4) / N)];
      const long = Math.hypot(u - x, v - y) || 1;
      return [(x + u) / 2, (y + v) / 2, (u - x) / long, (v - y) / long];
    });
  const [ta, tb] = [dots(turned(from, 45), a), dots(turned(to, -45), b)];
  const W = N + 1;
  let best = { cost: Number.POSITIVE_INFINITY, shift: 0, back: new Uint8Array() };
  for (let shift = 0; shift < N; shift += 6) {
    // Walk along both outlines together; a step may favour one of them.
    const sum = new Float64Array(W * W).fill(Number.POSITIVE_INFINITY);
    const back = new Uint8Array(W * W);
    sum[0] = 0;
    for (let i = 0; i <= N; i++)
      for (let j = Math.max(0, i - 26); j <= Math.min(N, i + 26); j++) {
        if (!i && !j) continue;
        const [p, q] = [ta[i % N], tb[(j + shift) % N]];
        const here =
          (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + TWIST * (1 - p[2] * q[2] - p[3] * q[3]);
        const both = i && j ? sum[(i - 1) * W + j - 1] + here : Number.POSITIVE_INFINITY;
        const left = i ? sum[(i - 1) * W + j] + here * 0.7 + 20 : Number.POSITIVE_INFINITY;
        const right = j ? sum[i * W + j - 1] + here * 0.7 + 20 : Number.POSITIVE_INFINITY;
        const least = Math.min(both, left, right);
        sum[i * W + j] = least;
        back[i * W + j] = least === both ? 0 : least === left ? 1 : 2;
      }
    const cost = sum[W * W - 1];
    if (cost < best.cost) best = { cost, shift, back };
  }
  const { shift, back } = best;
  let steps: Point[] = [];
  for (let [i, j] = [N, N]; i || j; ) {
    steps.unshift([i / N, j / N]);
    const w = back[i * W + j];
    if (w !== 2) i--;
    if (w !== 1) j--;
  }
  steps.unshift([0, 0]);
  // Iron the walk, or its little stairs would show as burrs on the edges.
  for (let n = 0; n < 5; n++)
    steps = steps.map((p, i) => {
      const [m, q] = [steps[i - 1], steps[i + 1]];
      return m && q ? [(m[0] + 2 * p[0] + q[0]) / 4, (m[1] + 2 * p[1] + q[1]) / 4] : p;
    });
  // The corners of each letter, placed on that walk.
  const other = (v: number, k: 0 | 1) => {
    const n = Math.max(
      1,
      steps.findIndex((s) => s[k] >= v),
    );
    const [p, q] = [steps[n - 1], steps[n]];
    const f = q[k] === p[k] ? 1 : (v - p[k]) / (q[k] - p[k]);
    return p[1 - k] + (q[1 - k] - p[1 - k]) * f;
  };
  const wrap = (v: number) => ((v % 1) + 1) % 1;
  const all: Point[] = [
    ...steps.slice(0, -1),
    ...a.map((v): Point => [v, other(v, 0)]),
    ...b.map((v) => wrap(v - shift / N)).map((v): Point => [other(v, 1), v]),
  ].sort((m, n) => m[0] - n[0] || m[1] - n[1]);
  return {
    from: all.map(([u]) => walk(from, a, u)),
    to: all.map(([, v]) => walk(to, b, v + shift / N)),
  };
}

const letters = [F, U, G, E].map((p) => (area(p) > 0 ? p : [...p].reverse()));
export const word = ["F", "U", "G", "E"];
const pairs = letters.map((p, i) => pair(p, letters[(i + 1) % 4]));

const soft = (t: number) => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * k * (k * (k * 6 - 15) + 10);
};

/** The outline after so many degrees. Upright at every quarter, and a new letter each time. */
export function outline(degrees: number) {
  const n = Math.floor(degrees / 90);
  const rest = degrees - n * 90;
  const { from, to } = pairs[((n % 4) + 4) % 4];
  const k = soft((rest / 90 - 0.2) / 0.6);
  const [a, b] = [(rest * Math.PI) / 180, ((rest - 90) * Math.PI) / 180];
  const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
  let d = "";
  for (let i = 0; i < from.length; i++) {
    const [[x, y], [u, v]] = [from[i], to[i]];
    const px = (x * ca - y * sa) * (1 - k) + (u * cb - v * sb) * k;
    const py = (x * sa + y * ca) * (1 - k) + (u * sb + v * cb) * k;
    d += `${i ? "L" : "M"}${px.toFixed(3)} ${py.toFixed(3)}`;
  }
  return `${d}Z`;
}
