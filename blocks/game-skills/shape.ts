/* Where the shoots run. All of it is measured in pixels of the stage, so any size of wall works. */
import { type Skill, skills } from "./skills";

export type Point = { x: number; y: number };
export type Size = { w: number; h: number };

/** Shares of the stage: the first wire, the way to the next one, and the soil. */
export const GROUND = 0.955;
export const wireAt = (y: number) => 0.79 - y * 0.16;
export const columnAt = (x: number) => 0.49 + x * 0.145;

export const spot = (k: Skill, size: Size): Point => ({
  x: columnAt(k.x) * size.w,
  y: wireAt(k.y) * size.h,
});

export type Way = { points: Point[]; at: number[]; length: number };

/** Corner points with round bends, cut into steps of about four pixels. */
function trace(corners: Point[], bend: number): Way {
  const points: Point[] = [];
  const add = (x: number, y: number) => points.push({ x, y });
  const line = (a: Point, b: Point) => {
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 4));
    for (let i = 0; i < n; i++) add(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n);
  };
  let from = corners[0];
  for (let i = 1; i < corners.length; i++) {
    const c = corners[i];
    const next = corners[i + 1];
    if (!next) {
      line(from, c);
      add(c.x, c.y);
      break;
    }
    const la = Math.hypot(c.x - from.x, c.y - from.y);
    const lb = Math.hypot(next.x - c.x, next.y - c.y);
    const r = Math.min(bend, la * 0.9, lb * 0.9);
    const a = { x: c.x + ((from.x - c.x) / la) * r, y: c.y + ((from.y - c.y) / la) * r };
    const b = { x: c.x + ((next.x - c.x) / lb) * r, y: c.y + ((next.y - c.y) / lb) * r };
    line(from, a);
    const n = Math.max(4, Math.round((r * 1.6) / 4));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const u = 1 - t;
      add(u * u * a.x + 2 * u * t * c.x + t * t * b.x, u * u * a.y + 2 * u * t * c.y + t * t * b.y);
    }
    from = b;
  }
  const at = [0];
  for (let i = 1; i < points.length; i++)
    at.push(at[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  return { points, at, length: at[at.length - 1] };
}

export function wayOf(k: Skill, size: Size): Way {
  const to = spot(k, size);
  const parent = skills.find((o) => o.id === k.needs);
  const from = parent ? spot(parent, size) : { x: columnAt(0) * size.w, y: to.y };
  const bend = Math.min(size.w, size.h) * 0.055;
  if (!parent && k.x === 0) from.y = wireAt(1) * size.h;
  /* A young arm leaves the trunk a little lower and swings up to its wire. */
  if (!parent && k.x) {
    from.y += bend * 0.7;
    const side = Math.sign(k.x);
    return trace([from, { x: from.x + side * bend * 1.5, y: to.y }, to], bend * 1.6);
  }
  return trace(
    from.x === to.x || from.y === to.y ? [from, to] : [from, { x: to.x, y: from.y }, to],
    bend,
  );
}

/** The point at a length along the way, with its direction. */
export function along(way: Way, s: number) {
  const { points, at } = way;
  let lo = 0;
  let hi = at.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (at[m] <= s) lo = m;
    else hi = m;
  }
  const a = points[lo];
  const b = points[hi];
  const f = Math.min(1, Math.max(0, (s - at[lo]) / (at[hi] - at[lo] || 1)));
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    turn: Math.atan2(b.y - a.y, b.x - a.x),
  };
}
