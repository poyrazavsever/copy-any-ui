/*
 * The ribbon as numbers. One unit is a hundredth of the headline's font size, counted from the top
 * left of the first line, so ribbon and words keep their places at every width.
 */

export type Knot = [x: number, y: number];

export const HOMES: Record<"wide" | "tall", { width: number; through: Knot[] }> = {
  wide: {
    width: 106,
    through: [
      [1000, 420],
      [790, 325],
      [655, 232],
      [610, 130],
      [556, 48],
      [485, 22],
      [400, 62],
      [335, 135],
      [310, 210],
      [340, 278],
      [415, 318],
      [480, 376],
      [512, 470],
      [512, 650],
      [520, 900],
    ],
  },
  tall: {
    width: 100,
    through: [
      [720, 20],
      [530, 8],
      [415, 36],
      [322, 95],
      [258, 175],
      [250, 262],
      [300, 336],
      [350, 412],
      [330, 505],
      [262, 620],
      [240, 900],
    ],
  },
};

export const NODES = 56;

/** Evenly spaced points on a smooth line through the given ones. */
export function lay(through: Knot[]): Knot[] {
  const fine: Knot[] = [];
  for (let i = 0; i < through.length - 1; i++) {
    const [a, b, c, d] = [
      through[Math.max(0, i - 1)],
      through[i],
      through[i + 1],
      through[Math.min(through.length - 1, i + 2)],
    ];
    for (let n = 0; n < 24; n++) {
      const t = n / 24;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      fine.push([at(0), at(1)]);
    }
  }
  fine.push(through[through.length - 1]);
  const run = [0];
  for (let i = 1; i < fine.length; i++)
    run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const total = run[run.length - 1];
  let j = 0;
  const even = Array.from({ length: NODES }, (_, i): Knot => {
    const want = (total * i) / (NODES - 1);
    while (j < run.length - 2 && run[j + 1] < want) j++;
    const t = (want - run[j]) / (run[j + 1] - run[j]);
    return [
      fine[j][0] + (fine[j + 1][0] - fine[j][0]) * t,
      fine[j][1] + (fine[j + 1][1] - fine[j][1]) * t,
    ];
  });
  // Rounds off what the spline leaves between two knots.
  for (let n = 0; n < 14; n++)
    for (const k of [0, 1] as const) {
      const was = even.map((p) => p[k]);
      for (let i = 1; i < NODES - 1; i++) even[i][k] = (was[i - 1] + 2 * was[i] + was[i + 1]) / 4;
    }
  return even;
}

/** Outline of a band along the points; where it is stretched it gets thinner, like rubber. */
export function band(points: Knot[], width: number, rest: number) {
  const last = points.length - 1;
  const gap = points.map((p, i) => {
    const q = points[Math.min(last, i + 1)];
    return i < last ? Math.hypot(q[0] - p[0], q[1] - p[1]) : rest;
  });
  const one: Knot[] = [];
  const two: Knot[] = [];
  for (let i = 0; i <= last; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(last, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let pull = 0;
    for (let k = -3; k <= 2; k++) pull += gap[Math.max(0, Math.min(last, i + k))] / 6;
    const half = (width / 2) * Math.max(0.55, Math.min(1.12, (rest / pull) ** 0.7));
    const nx = (-(b[1] - a[1]) / len) * half;
    const ny = ((b[0] - a[0]) / len) * half;
    one.push([points[i][0] + nx, points[i][1] + ny]);
    two.push([points[i][0] - nx, points[i][1] - ny]);
  }
  const line = (side: Knot[]) => {
    let d = "";
    for (let i = 1; i < side.length - 1; i++) {
      const [x, y] = side[i];
      const [u, v] = side[i + 1];
      d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + u) / 2).toFixed(1)} ${((y + v) / 2).toFixed(1)}`;
    }
    return d;
  };
  const back = two.reverse();
  const at = ([x, y]: Knot) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M${at(one[0])}${line(one)}L${at(back[0])}${line(back)}Z`;
}
