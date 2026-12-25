/**
 * The ways from the station to the door, found on the street plan the town was cut from. Runs on the
 * server; the page gets three finished lines.
 */
import { type Cell, cells, halt, home, lay, middle, type Point, QUAY, ROAD, STREET } from "./city";

export type Mode = "foot" | "bike" | "tram";
export type Way = {
  line: Point[];
  /** Where the tram ends and the last steps begin, 0 to 1. */
  foot: number;
  stops: Point[];
  metres: number;
  minutes: number;
};

const key = ([x, y]: Point) => `${Math.round(x * 2)},${Math.round(y * 2)}`;
const mid = (c: Cell, i: number): Point => {
  const [a, b] = [c.p[i], c.p[(i + 1) % c.p.length]];
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
};
const sideTo = (c: Cell, to: Point) =>
  c.p
    .map((_, i) => mid(c, i))
    .sort(
      (a, b) => Math.hypot(a[0] - to[0], a[1] - to[1]) - Math.hypot(b[0] - to[0], b[1] - to[1]),
    )[0];
const goal = sideTo(home, [90, -10]);
const start = sideTo(halt, [-560, 130]);

type Edge = { to: string; long: number; gap: number };
const spot = new Map<string, Point>();
const plan = new Map<string, Edge[]>();
{
  const inner = cells.filter((c) => {
    const [x, y] = middle(c.p);
    return x > -1000 && x < 600 && Math.abs(y) < 420;
  });
  const corners = [...inner.flatMap((c) => c.p), goal, start];
  const points = [...new Map(corners.map((p) => [key(p), p])).values()];
  const link = (a: Point, b: Point, gap: number) => {
    const [ka, kb] = [key(a), key(b)];
    if (ka === kb) return;
    spot.set(ka, a);
    spot.set(kb, b);
    const long = Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (const [from, to] of [
      [ka, kb],
      [kb, ka],
    ]) {
      const list = plan.get(from) ?? [];
      if (!list.some((e) => e.to === to)) list.push({ to, long, gap });
      plan.set(from, list);
    }
  };
  for (const c of inner)
    c.p.forEach((a, i) => {
      const b = c.p[(i + 1) % c.p.length];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [dx, dy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
      const on = points
        .map((q): [number, Point] => [(q[0] - a[0]) * dx + (q[1] - a[1]) * dy, q])
        .filter(
          ([t, q]) =>
            t > -0.3 && t < long + 0.3 && Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) < 0.3,
        )
        .sort((m, n) => m[0] - n[0]);
      for (let k = 1; k < on.length; k++) link(on[k - 1][1], on[k][1], c.gap[i]);
    });
}

/** The cheapest way between two corners (Dijkstra); `taste` says what a metre of each street costs. */
function find(from: string, to: string, taste: (gap: number) => number): Point[] {
  const cost = new Map([[from, 0]]);
  const back = new Map<string, string>();
  const open = new Set([from]);
  while (open.size) {
    let here = "";
    for (const k of open) if (!here || (cost.get(k) ?? 0) < (cost.get(here) ?? 0)) here = k;
    if (here === to) break;
    open.delete(here);
    for (const e of plan.get(here) ?? []) {
      const c = (cost.get(here) ?? 0) + e.long * taste(e.gap) + 2;
      if (c < (cost.get(e.to) ?? Number.POSITIVE_INFINITY)) {
        cost.set(e.to, c);
        back.set(e.to, here);
        open.add(e.to);
      }
    }
  }
  const path: Point[] = [];
  for (let k: string | undefined = to; k; k = back.get(k)) path.unshift(spot.get(k) ?? [0, 0]);
  return path;
}

const measure = (p: Point[]) =>
  p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const main = [...plan]
  .filter(([, e]) => e.some((x) => x.gap === ROAD))
  .map(([k]) => k)
  .sort((a, b) => measure([spot.get(a) ?? [0, 0], goal]) - measure([spot.get(b) ?? [0, 0], goal]));
const METRE = 1.4;
const way = (parts: Point[][], pace: number, extra = 0): Way => {
  const [ride, walk = []] = parts.map((p) => lay(p, false));
  const line = [...ride, ...walk.slice(1)].map(([x, y]): Point => [+x.toFixed(1), +y.toFixed(1)]);
  const [length, first] = [measure(line), measure(ride)];
  return {
    line,
    foot: walk.length ? first / length : 1,
    stops: walk.length ? [0.4, 0.72, 1].map((k) => ride[Math.round((ride.length - 1) * k)]) : [],
    metres: Math.round((length * METRE) / 50) * 50,
    minutes: Math.round((first * METRE) / pace + ((length - first) * METRE) / 80 + extra),
  };
};
const [a, z] = [key(start), key(goal)];
export const ways: Record<Mode, Way> = {
  foot: way([find(a, z, (g) => (g === ROAD ? 1.25 : 1))], 80),
  bike: way(
    [find(a, z, (g) => (g === QUAY ? 0.3 : g === ROAD ? 0.55 : g === STREET ? 1.2 : 2.2))],
    240,
  ),
  tram: way([find(a, main[0], (g) => (g === ROAD ? 0.5 : 4)), find(main[0], z, () => 1)], 330, 1),
};
