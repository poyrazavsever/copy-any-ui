import { WAY } from "./data";

type Point = { x: number; y: number };

/** A soft curve through all points of the way, as many short straight pieces. */
function curve(points: [number, number][], steps = 10): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i];
    const c = points[i + 1];
    if (!b || !c) continue;
    const a = points[i - 1] ?? b;
    const d = points[i + 2] ?? c;
    for (let step = 0; step < steps; step++) {
      const t = step / steps;
      const mix = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push({ x: mix(0), y: mix(1) });
    }
  }
  const last = points[points.length - 1];
  if (last) out.push({ x: last[0], y: last[1] });
  return out;
}

const points = curve(WAY);
const sums = points.reduce<number[]>((all, point, index) => {
  const before = points[index - 1];
  const more = before ? Math.hypot(point.x - before.x, point.y - before.y) : 0;
  all.push((all[index - 1] ?? 0) + more);
  return all;
}, []);

export const LONG = sums[sums.length - 1] ?? 0;
export const LEAD = points
  .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
  .join("");

/** Stretches of the same length would need a table; this is it, for the dog that runs along. */
export const SHARES = sums.map((sum) => sum / LONG);
export const XS = points.map((point) => point.x);
export const YS = points.map((point) => point.y);
