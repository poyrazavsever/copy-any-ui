/** A vase is four radii on its outline and a height, all in centimetres. */
export type Shape = { r: [number, number, number, number]; h: number };

export const AT = [0, 0.36, 0.76, 1] as const;
export const POINTS = [
  { name: "Foot", min: 3, max: 8 },
  { name: "Belly", min: 4, max: 12.5 },
  { name: "Neck", min: 2, max: 9.5 },
  { name: "Lip", min: 2.4, max: 10.5 },
] as const;
export const HEIGHT = { min: 18, max: 37 };
export const WALL = 0.6;
export const BASE = 1.8;

export const saved: { name: string; shape: Shape }[] = [
  { name: "Sunday", shape: { r: [4.6, 10.2, 3, 4.8], h: 34 } },
  { name: "Heron", shape: { r: [6.4, 4.2, 4.6, 7.8], h: 37 } },
  { name: "Pond", shape: { r: [5, 11.8, 8.6, 9.6], h: 20 } },
];

/** Second derivatives of the natural cubic spline through the four radii. */
function bend(r: readonly number[]) {
  const [h0, h1, h2] = [AT[1] - AT[0], AT[2] - AT[1], AT[3] - AT[2]];
  const d1 = 6 * ((r[2] - r[1]) / h1 - (r[1] - r[0]) / h0);
  const d2 = 6 * ((r[3] - r[2]) / h2 - (r[2] - r[1]) / h1);
  const a = 2 * (h0 + h1);
  const c = 2 * (h1 + h2);
  const det = a * c - h1 * h1;
  return [0, (d1 * c - d2 * h1) / det, (a * d2 - h1 * d1) / det, 0];
}

/** Radius at `t`, 0 at the foot and 1 at the lip. */
export function outline(r: readonly number[]) {
  const m = bend(r);
  return (t: number) => {
    const i = t < AT[1] ? 0 : t < AT[2] ? 1 : 2;
    const h = AT[i + 1] - AT[i];
    const a = (AT[i + 1] - t) / h;
    const b = 1 - a;
    const v =
      a * r[i] + b * r[i + 1] + (((a ** 3 - a) * m[i] + (b ** 3 - b) * m[i + 1]) * h * h) / 6;
    return Math.max(1.5, v);
  };
}

/** What the workshop needs to know. Price follows from the weight as it is shown. */
export function measure({ r, h }: Shape) {
  const at = outline(r);
  const n = 160;
  let outer = 0;
  let inner = 0;
  let widest = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = at(t);
    widest = Math.max(widest, x);
    outer += Math.PI * x * x * (h / n);
    if (t * h > BASE) inner += Math.PI * (x - WALL) ** 2 * (h / n);
  }
  const kilos = Math.round(((outer - inner) * 2.5) / 100) / 10;
  return {
    height: h,
    litres: inner / 1000,
    kilos,
    widest: widest * 2,
    mouth: (r[3] - WALL) * 2,
    foot: r[0] * 2,
    price: Math.round(36 + kilos * 48),
  };
}

/** The outline as an SVG path, centred on x = 0 and standing on y = 0. */
export function silhouette({ r, h }: Shape) {
  const at = outline(r);
  const side = Array.from({ length: 41 }, (_, i) => [at(i / 40), -(i / 40) * h]);
  const right = side.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`);
  const left = side.reverse().map(([x, y]) => `${(-x).toFixed(2)} ${y.toFixed(2)}`);
  return `M${right.join("L")}L${left.join("L")}Z`;
}
