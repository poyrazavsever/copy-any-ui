import { routes } from "./city";

export type Point = [number, number];
export type Route = { points: Point[]; sums: number[]; length: number };

/** One unit on the map in kilometres. */
export const KM = 0.0042;

function read(d: string): Route {
  const n = (d.match(/-?\d+/g) ?? []).map(Number);
  const points: Point[] = [[n[0], n[1]]];
  const sums = [0];
  for (let i = 2; i < n.length; i += 2) {
    const [x, y] = points[points.length - 1];
    points.push([x + n[i], y + n[i + 1]]);
    sums.push(sums[sums.length - 1] + Math.hypot(n[i], n[i + 1]));
  }
  return { points, sums, length: sums[sums.length - 1] };
}

export const lines = Object.fromEntries(
  Object.entries(routes).map(([id, d]) => [id, read(d)]),
) as Record<keyof typeof routes, Route>;

/** The place `far` units along the route, and the index of the last corner before it. */
export function along(r: Route, far: number): { x: number; y: number; i: number } {
  const d = Math.min(r.length, Math.max(0, far));
  let i = 0;
  while (i < r.points.length - 2 && r.sums[i + 1] < d) i++;
  const k = (d - r.sums[i]) / (r.sums[i + 1] - r.sums[i] || 1);
  const [a, b] = [r.points[i], r.points[i + 1]];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, i };
}

export type View = { x: number; y: number; z: number };

/**
 * A flight that rises, travels and comes down again, so it feels the same over any distance
 * (van Wijk and Nuij, "Smooth and efficient zooming and panning"). `w` is the width of the view.
 */
export function flight(a: View, b: View, w: number) {
  const rho = 1.25;
  const [w0, w1] = [w / a.z, w / b.z];
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  if (far < 1) {
    const S = Math.abs(Math.log(w1 / w0)) / rho;
    return { S, at: (k: number): View => ({ x: b.x, y: b.y, z: a.z * (b.z / a.z) ** k }) };
  }
  const bend = (v: number, s: number) =>
    (w1 * w1 - w0 * w0 + s * rho ** 4 * far * far) / (2 * v * rho * rho * far);
  const r = (q: number) => Math.log(Math.sqrt(q * q + 1) - q);
  const r0 = r(bend(w0, 1));
  const S = (r(bend(w1, -1)) - r0) / rho;
  return {
    S,
    at(k: number): View {
      const s = k * S;
      const u = ((w0 / rho ** 2) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0))) / far;
      const width = (w0 * Math.cosh(r0)) / Math.cosh(rho * s + r0);
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: w / width };
    },
  };
}
