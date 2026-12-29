type P = readonly [number, number];

export type Face = { id: string; name: string; points: P[] };

/** Right half of five head outlines, crown to chin, in millimetres. The eyes are at y 0. */
export const FACES: Face[] = [
  {
    id: "oval",
    name: "Oval",
    points: [
      [0, -118],
      [46, -105],
      [66, -66],
      [70, -20],
      [68, 20],
      [59, 62],
      [40, 94],
      [18, 110],
      [0, 113],
    ],
  },
  {
    id: "round",
    name: "Round",
    points: [
      [0, -112],
      [50, -100],
      [70, -62],
      [73, -20],
      [73, 20],
      [67, 56],
      [49, 85],
      [23, 101],
      [0, 104],
    ],
  },
  {
    id: "square",
    name: "Square",
    points: [
      [0, -114],
      [52, -104],
      [69, -66],
      [72, -20],
      [72, 20],
      [70, 62],
      [55, 94],
      [28, 107],
      [0, 108],
    ],
  },
  {
    id: "heart",
    name: "Heart",
    points: [
      [0, -116],
      [52, -104],
      [72, -66],
      [71, -20],
      [67, 20],
      [53, 60],
      [33, 90],
      [13, 108],
      [0, 112],
    ],
  },
  {
    id: "long",
    name: "Long",
    points: [
      [0, -128],
      [44, -114],
      [63, -72],
      [67, -20],
      [66, 22],
      [60, 66],
      [43, 102],
      [20, 120],
      [0, 123],
    ],
  },
];

const EYES = 3;
/** Width of the drawn head at the eyes. */
export const faceWidth = (f: Face) => 2 * f.points[EYES][0];
export const earX = (points: readonly P[]) => points[EYES][0] + 2;

const n = (v: number) => v.toFixed(1);

/** A smooth closed line through the points and their mirror image. */
export function headPath(points: readonly P[]) {
  const left = points
    .slice(1, -1)
    .reverse()
    .map(([x, y]) => [-x, y] as const);
  const all = [...points, ...left];
  const at = (i: number) => all[(i + all.length) % all.length];
  let d = `M${n(all[0][0])} ${n(all[0][1])}`;
  for (let i = 0; i < all.length; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return `${d}Z`;
}

export function earPath(points: readonly P[], side: 1 | -1) {
  const x = points[EYES][0] - 3;
  const p = (dx: number, y: number) => `${n(side * (x + dx))} ${y}`;
  return `M${p(0, -12)}C${p(8, -22)} ${p(17, -14)} ${p(15, 4)}C${p(14, 20)} ${p(11, 38)} ${p(4, 40)}C${p(0, 41)} ${p(-4, 36)} ${p(-6, 28)}Z`;
}

export function fit(frame: number, face: number) {
  const gap = frame - face;
  if (gap === 0) return "Same width as this face. Sits well.";
  const by = `${Math.abs(gap)} mm ${gap < 0 ? "narrower" : "wider"} than this face`;
  if (gap < -8) return `${by}. May press at the temples.`;
  if (gap > 3) return `${by}. May slide down.`;
  return `${by}. Sits well.`;
}
