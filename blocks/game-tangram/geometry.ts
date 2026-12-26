/*
 * Exact geometry for the seven pieces. One unit is the short side of the smallest triangle, so
 * the whole set covers 8 square units and every corner is a sum of whole numbers and roots of 2.
 */

export type Pt = readonly [number, number];
export type Kind = "large" | "medium" | "small" | "square" | "slant";
/** Centre, turns of 45 degrees, and whether it lies on its other side. */
export type Pose = { x: number; y: number; rot: number; flip: boolean };

export const R2 = Math.SQRT2;
const EPS = 1e-6;

const middle = (p: Pt[]): Pt => {
  let a = 0;
  let x = 0;
  let y = 0;
  p.forEach((c, i) => {
    const d = p[(i + 1) % p.length];
    const k = c[0] * d[1] - d[0] * c[1];
    a += k;
    x += (c[0] + d[0]) * k;
    y += (c[1] + d[1]) * k;
  });
  return [x / (3 * a), y / (3 * a)];
};
const centred = (p: Pt[]): Pt[] => {
  const [x, y] = middle(p);
  return p.map((c) => [c[0] - x, c[1] - y]);
};

/** The pieces around their own centre of weight. */
export const SHAPE: Record<Kind, Pt[]> = {
  large: centred([
    [0, 0],
    [2, 0],
    [0, 2],
  ]),
  medium: centred([
    [0, 0],
    [R2, 0],
    [0, R2],
  ]),
  small: centred([
    [0, 0],
    [1, 0],
    [0, 1],
  ]),
  square: centred([
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]),
  slant: centred([
    [0, 0],
    [1, 0],
    [2, 1],
    [1, 1],
  ]),
};

export const area = (p: Pt[]) =>
  Math.abs(
    p.reduce((s, c, i) => {
      const d = p[(i + 1) % p.length];
      return s + c[0] * d[1] - d[0] * c[1];
    }, 0) / 2,
  );

/** Corners on the table, always clockwise on screen. */
export function place(kind: Kind, pose: Pose): Pt[] {
  const a = (pose.rot * Math.PI) / 4;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const out = SHAPE[kind].map(([px, py]): Pt => {
    const x = pose.flip ? -px : px;
    return [pose.x + x * c - py * s, pose.y + x * s + py * c];
  });
  return pose.flip ? out.reverse() : out;
}

const side = (a: Pt, b: Pt, p: Pt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/** Area that two convex pieces share. */
export function shared(a: Pt[], b: Pt[]) {
  let out = a;
  for (let i = 0; i < b.length && out.length > 2; i++) {
    const p = b[i];
    const q = b[(i + 1) % b.length];
    const from = out;
    out = [];
    for (let j = 0; j < from.length; j++) {
      const c = from[j];
      const d = from[(j + 1) % from.length];
      const fc = side(p, q, c);
      const fd = side(p, q, d);
      if (fc >= 0) out.push(c);
      if ((fc > 0 && fd < 0) || (fc < 0 && fd > 0)) {
        const t = fc / (fc - fd);
        out.push([c[0] + t * (d[0] - c[0]), c[1] + t * (d[1] - c[1])]);
      }
    }
  }
  return out.length > 2 ? area(out) : 0;
}

/** Makes sure a hand-written polygon runs clockwise on screen, as `shared` expects. */
export function wind(p: Pt[]): Pt[] {
  let s = 0;
  p.forEach((c, i) => {
    const d = p[(i + 1) % p.length];
    s += c[0] * d[1] - d[0] * c[1];
  });
  return s < 0 ? [...p].reverse() : p;
}

const inside = (p: Pt[], x: number, y: number) =>
  p.every((c, i) => side(c, p[(i + 1) % p.length], [x, y]) >= -EPS);

export type Edge = readonly [Pt, Pt];
export type Goal = { parts: Pt[][]; corners: Pt[]; edges: Edge[] };

/** Corners and edges you can see from outside. Seams inside the shape stay a secret. */
export function outline(parts: Pt[][]): Goal {
  const covered = (x: number, y: number) => parts.some((p) => inside(p, x, y));
  const corners: Pt[] = [];
  const edges: Edge[] = [];
  for (const p of parts) {
    p.forEach((c, i) => {
      const open = Array.from({ length: 16 }, (_, k) => ((k + 0.5) * Math.PI) / 8).some(
        (a) => !covered(c[0] + Math.cos(a) * 0.02, c[1] + Math.sin(a) * 0.02),
      );
      if (open && !corners.some((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) < EPS)) corners.push(c);
      const d = p[(i + 1) % p.length];
      const len = Math.hypot(d[0] - c[0], d[1] - c[1]);
      const nx = (d[1] - c[1]) / len;
      const ny = -(d[0] - c[0]) / len;
      const free = [0.1, 0.5, 0.9].some(
        (t) => !covered(c[0] + (d[0] - c[0]) * t + nx * 0.02, c[1] + (d[1] - c[1]) * t + ny * 0.02),
      );
      if (free) edges.push([c, d]);
    });
  }
  return { parts, corners, edges };
}

export const within = (p: Pt[], goal: Goal) =>
  goal.parts.reduce((s, q) => s + shared(p, q), 0) > area(p) - 0.01;

/** Any arrangement counts: everything inside, nothing on top of anything else. */
export function solved(pieces: Pt[][], goal: Goal) {
  return (
    pieces.every((p) => within(p, goal)) &&
    pieces.every((p, i) => pieces.every((q, j) => j <= i || shared(p, q) < 0.01))
  );
}

/** Where a piece that was let go wants to click to, or null when nothing is near. */
export function snap(kind: Kind, pose: Pose, others: Pt[][], goal: Goal, reach = 0.34) {
  const own = place(kind, pose);
  const corners = [...goal.corners, ...others.flat()];
  let best: { dx: number; dy: number; cost: number } | null = null;
  const offer = (dx: number, dy: number, extra: number) => {
    const d = Math.hypot(dx, dy);
    if (d > reach) return;
    const moved = own.map(([x, y]): Pt => [x + dx, y + dy]);
    let cost = d + extra;
    if (others.some((o) => shared(moved, o) > 0.01)) cost += 0.6;
    if (!within(moved, goal)) cost += 0.2;
    if (!best || cost < best.cost) best = { dx, dy, cost };
  };
  for (const c of own) for (const t of corners) offer(t[0] - c[0], t[1] - c[1], 0);

  // no corner near: lie flush against an edge instead
  const edges = [
    ...goal.edges,
    ...others.flatMap((o) => o.map((c, i): Edge => [c, o[(i + 1) % o.length]])),
  ];
  own.forEach((c, i) => {
    const d = own[(i + 1) % own.length];
    for (const [a, b] of edges) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ux = (b[0] - a[0]) / len;
      const uy = (b[1] - a[1]) / len;
      if (Math.abs(ux * (d[1] - c[1]) - uy * (d[0] - c[0])) > EPS) continue;
      const off = (c[0] - a[0]) * -uy + (c[1] - a[1]) * ux;
      const s = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy;
      const e = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy;
      if (Math.min(Math.max(s, e), len) - Math.max(Math.min(s, e), 0) < 0.3) continue;
      offer(uy * off, -ux * off, 0.22);
    }
  });
  const hit = best as { dx: number; dy: number; cost: number } | null;
  return hit ? { ...pose, x: pose.x + hit.dx, y: pose.y + hit.dy } : null;
}

/** The pose that puts a piece exactly on a polygon. */
export function poseOf(kind: Kind, target: Pt[]): Pose {
  const [x, y] = middle(target);
  for (const flip of [false, true]) {
    for (let rot = 0; rot < 8; rot++) {
      const pose = { x, y, rot, flip };
      const near = place(kind, pose).every((c) =>
        target.some((t) => Math.hypot(t[0] - c[0], t[1] - c[1]) < 1e-4),
      );
      if (near) return pose;
    }
  }
  throw new Error(`no pose for ${kind}`);
}
