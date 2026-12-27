import type { Line, V } from "./mobile";

/*
 * The eye stands in front of the room. A hundred units of the picture are one unit of the mobile at
 * the thread it hangs on, and the hanging point is the origin. The drawn still and the WebGL scene
 * share this, so that one lies exactly over the other.
 */
export const EYE: V = [0, -2.1, 13];
export const FOCUS = 1300;
export const WALL = -1.9;
/** Where the light comes from: up on the left, in front. */
export const LIGHT: V = [-0.62, 0.5, 1];

export const see = (p: ArrayLike<number>) => {
  const k = FOCUS / (EYE[2] - p[2]);
  return { x: (p[0] - EYE[0]) * k, y: (EYE[1] - p[1]) * k + (EYE[1] * -FOCUS) / EYE[2], k };
};
const onWall = (p: V): V => {
  const t = (p[2] - WALL) / LIGHT[2];
  return [p[0] - LIGHT[0] * t, p[1] - LIGHT[1] * t, WALL];
};

const n = (v: number) => Math.round(v * 10) / 10;
export type Drawing = { shadow: string; thread: string; far: string; near: string; chosen: string };

/** All lines as a handful of paths, for the still and for browsers without WebGL. */
export function draw(lines: Line[], value: number): Drawing {
  const out: Drawing = { shadow: "", thread: "", far: "", near: "", chosen: "" };
  for (const l of lines) {
    if (l.kind === "knot") continue;
    const [a, b] = [see(l.a), see(l.b)];
    const d = `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`;
    if (l.kind === "thread") {
      out.thread += d;
      continue;
    }
    const w = l.r * (a.k + b.k);
    const [p, q] = [see(onWall(l.a)), see(onWall(l.b))];
    out.shadow += `M${n(p.x)} ${n(p.y)}L${n(q.x)} ${n(q.y)}`;
    /* A straw as a thin outline, so that every one has its own thickness. */
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const [ox, oy] = [(-(b.y - a.y) / len) * w * 0.5, ((b.x - a.x) / len) * w * 0.5];
    const bar = `M${n(a.x + ox)} ${n(a.y + oy)}L${n(b.x + ox)} ${n(b.y + oy)}L${n(b.x - ox)} ${n(b.y - oy)}L${n(a.x - ox)} ${n(a.y - oy)}Z`;
    if (l.value === value) out.chosen += bar;
    else if (l.a[2] + l.b[2] < 0) out.far += bar;
    else out.near += bar;
  }
  return out;
}
