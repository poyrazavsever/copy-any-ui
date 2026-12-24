/** Every shape is a radius per angle, so any one can turn into any other. */
export const POINTS = 240;

const ray = (a: number, b: number, t: number) =>
  Math.min(a / Math.abs(Math.cos(t) || 1e-6), b / Math.abs(Math.sin(t) || 1e-6));

function star(t: number, n: number, inner: number) {
  const half = Math.PI / n;
  const u = Math.abs(((((t % (2 * half)) + 2 * half) % (2 * half)) - half) / half);
  // Straight edges between the tip (u = 1) and the notch (u = 0).
  const a = (1 - u) * half;
  return (inner * Math.sin(half)) / (inner * Math.sin(half - a) + Math.sin(a));
}

/** The classic heart curve, read off as a distance from its middle. */
function heart(t: number) {
  const x = Math.cos(t);
  const y = -Math.sin(t);
  let best = 0;
  let near = 1;
  for (let i = 0; i < 720; i++) {
    const u = (i / 720) * Math.PI * 2;
    const px = 16 * Math.sin(u) ** 3;
    const py = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u) + 1.5;
    const size = Math.hypot(px, py);
    const off = 1 - (px * x + py * y) / size;
    if (off < near) {
      near = off;
      best = size;
    }
  }
  return best / 16.4;
}

const radius = {
  circle: () => 0.86,
  plus: (t: number) => Math.max(ray(1, 0.36, t), ray(0.36, 1, t)),
  square: (t: number) => Math.min(ray(0.78, 0.78, t), 1.02),
  triangle: (t: number) => Math.min(star(t, 3, 0.5), 0.98),
  star: (t: number) => star(t, 9, 0.62),
  burst: (t: number) => star(t, 5, 0.52),
  flower: (t: number) => 0.8 + 0.17 * Math.cos(t * 6),
  clover: (t: number) => 0.44 + 0.52 * Math.sqrt(Math.abs(Math.cos(t * 2))),
  heart,
};
export type ShapeName = keyof typeof radius;

export const radii = (name: ShapeName) =>
  Array.from({ length: POINTS }, (_, i) => radius[name]((i / POINTS) * Math.PI * 2));

export function outline(r: ArrayLike<number>, turn: number) {
  let d = "";
  for (let i = 0; i < POINTS; i++) {
    const t = (i / POINTS) * Math.PI * 2 + turn;
    d += `${i ? "L" : "M"}${(r[i] * 100 * Math.cos(t)).toFixed(1)} ${(r[i] * 100 * Math.sin(t)).toFixed(1)}`;
  }
  return `${d}Z`;
}

/** Value between the points of a curve that runs smoothly through all of them. */
export function along(v: ArrayLike<number>, at: number) {
  const last = v.length - 1;
  const i = Math.min(last - 1, Math.max(0, Math.floor(at)));
  const f = at - i;
  const a = v[Math.max(0, i - 1)];
  const b = v[i];
  const c = v[i + 1];
  const d = v[Math.min(last, i + 2)];
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
