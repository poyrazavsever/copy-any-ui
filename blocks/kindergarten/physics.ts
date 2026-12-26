/*
 * A small world of rigid bodies seen from the side: boxes, triangles, arches, wheels and a ball.
 * Contacts are found with separating axes and solved with sequential impulses, four small steps
 * a frame, which is enough for a house of blocks to stand still.
 */

export type Point = [number, number];
type Convex = { pts: Point[]; normals: Point[] };
type Round = { r: number };
export type Part = Convex | Round;

export type Body = {
  id: number;
  parts: Part[];
  /** Distance from the middle to the farthest point. */
  reach: number;
  m: number;
  i: number;
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  w: number;
  bounce: number;
  /** Set while a block flies to its place: it touches nothing. */
  ghost?: boolean;
  /** World points of every part, renewed each step. */
  now: { pts: Point[]; normals: Point[]; r: number }[];
};

type Hit = {
  a: Body;
  b: Body;
  key: number;
  x: number;
  y: number;
  nx: number;
  ny: number;
  deep: number;
  jn: number;
  jt: number;
  mn: number;
  mt: number;
  back: number;
};

export type Hand = { body: Body; lx: number; ly: number; x: number; y: number; turn: number };

const GRAVITY = -30;
const GRIP = 0.55;
const STEPS = 4;
const TURNS = 8;

const isRound = (p: Part): p is Round => "r" in p;

export function convex(pts: Point[]): Convex {
  const normals = pts.map((p, i): Point => {
    const q = pts[(i + 1) % pts.length];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(dx, dy);
    return [dy / l, -dx / l];
  });
  return { pts, normals };
}

function weigh(part: Part) {
  if (isRound(part)) return { area: Math.PI * part.r ** 2, i: (Math.PI * part.r ** 4) / 2 };
  let [area, i] = [0, 0];
  part.pts.forEach(([x, y], k) => {
    const [u, v] = part.pts[(k + 1) % part.pts.length];
    const c = x * v - u * y;
    area += c / 2;
    i += (c * (x * x + x * u + u * u + y * y + y * v + v * v)) / 12;
  });
  return { area, i };
}

export function makeBody(id: number, parts: Part[], fixed = false, weight = 1): Body {
  let [area, i, reach] = [0, 0, 0];
  for (const part of parts) {
    const w = weigh(part);
    area += w.area;
    i += w.i;
    if (isRound(part)) reach = Math.max(reach, part.r);
    else for (const [x, y] of part.pts) reach = Math.max(reach, Math.hypot(x, y));
  }
  return {
    id,
    parts,
    reach,
    m: fixed ? 0 : 1 / area / weight,
    i: fixed ? 0 : 1 / i / weight,
    x: 0,
    y: 0,
    a: 0,
    vx: 0,
    vy: 0,
    w: 0,
    bounce: 0.08,
    now: parts.map((p) => ({
      pts: isRound(p) ? [[0, 0]] : p.pts.map(([x, y]): Point => [x, y]),
      normals: isRound(p) ? [] : p.normals.map(([x, y]): Point => [x, y]),
      r: isRound(p) ? p.r : 0,
    })),
  };
}

function place(b: Body) {
  const [c, s] = [Math.cos(b.a), Math.sin(b.a)];
  b.parts.forEach((part, k) => {
    const now = b.now[k];
    if (isRound(part)) {
      now.pts[0][0] = b.x;
      now.pts[0][1] = b.y;
      return;
    }
    part.pts.forEach(([x, y], j) => {
      now.pts[j][0] = b.x + c * x - s * y;
      now.pts[j][1] = b.y + s * x + c * y;
    });
    part.normals.forEach(([x, y], j) => {
      now.normals[j][0] = c * x - s * y;
      now.normals[j][1] = s * x + c * y;
    });
  });
}

type Shape = Body["now"][number];
type Touch = { x: number; y: number; nx: number; ny: number; deep: number; f: number };

/** The edge of p that keeps q farthest away, and how far that is. */
function apart(p: Shape, q: Shape) {
  let best = -Infinity;
  let edge = 0;
  for (let i = 0; i < p.pts.length; i++) {
    const [nx, ny] = p.normals[i];
    const [px, py] = p.pts[i];
    let low = Infinity;
    for (const [x, y] of q.pts) low = Math.min(low, nx * (x - px) + ny * (y - py));
    if (low > best) {
      best = low;
      edge = i;
    }
  }
  return { best, edge };
}

function polygons(p: Shape, q: Shape, out: Touch[]) {
  const one = apart(p, q);
  if (one.best > 0) return;
  const two = apart(q, p);
  if (two.best > 0) return;
  const flip = two.best > one.best + 0.002;
  const [ref, inc, e] = flip ? [q, p, two.edge] : [p, q, one.edge];
  const [nx, ny] = ref.normals[e];
  const a = ref.pts[e];
  const b = ref.pts[(e + 1) % ref.pts.length];
  let k = 0;
  let low = Infinity;
  inc.normals.forEach(([x, y], i) => {
    const d = x * nx + y * ny;
    if (d < low) {
      low = d;
      k = i;
    }
  });
  const [tx, ty] = [-ny, nx];
  const from = tx * a[0] + ty * a[1];
  const to = tx * b[0] + ty * b[1];
  const c = inc.pts[k];
  const d = inc.pts[(k + 1) % inc.pts.length];
  const tc = tx * c[0] + ty * c[1] - from;
  const td = tx * d[0] + ty * d[1] - from;
  const run = td - tc;
  const end = to - from;
  [tc, td].forEach((t, j) => {
    const at = Math.min(end, Math.max(0, t));
    const mix = Math.abs(run) < 1e-9 ? j : (at - tc) / run;
    if (mix < -0.001 || mix > 1.001) return;
    const x = c[0] + (d[0] - c[0]) * mix;
    const y = c[1] + (d[1] - c[1]) * mix;
    const deep = -(nx * (x - a[0]) + ny * (y - a[1]));
    if (deep < 0) return;
    const f = (e * 16 + k) * 4 + j * 2 + (flip ? 1 : 0);
    out.push({ x, y, nx: flip ? -nx : nx, ny: flip ? -ny : ny, deep, f });
  });
}

/** A round thing against a polygon. The normal points from the polygon to the round thing. */
function roundPolygon(p: Shape, q: Shape, out: Touch[], sign: number) {
  const [cx, cy] = q.pts[0];
  let best = -Infinity;
  let edge = 0;
  p.normals.forEach(([nx, ny], i) => {
    const d = nx * (cx - p.pts[i][0]) + ny * (cy - p.pts[i][1]);
    if (d > best) {
      best = d;
      edge = i;
    }
  });
  if (best > q.r) return;
  const a = p.pts[edge];
  const b = p.pts[(edge + 1) % p.pts.length];
  const [ex, ey] = [b[0] - a[0], b[1] - a[1]];
  const t = ((cx - a[0]) * ex + (cy - a[1]) * ey) / (ex * ex + ey * ey);
  let [nx, ny] = p.normals[edge];
  let deep = q.r - best;
  if (best > 0 && (t < 0 || t > 1)) {
    const v = t < 0 ? a : b;
    const l = Math.hypot(cx - v[0], cy - v[1]);
    if (l > q.r) return;
    [nx, ny, deep] = [(cx - v[0]) / l, (cy - v[1]) / l, q.r - l];
  }
  out.push({ x: cx - nx * q.r, y: cy - ny * q.r, nx: nx * sign, ny: ny * sign, deep, f: edge });
}

function rounds(p: Shape, q: Shape, out: Touch[]) {
  const [dx, dy] = [q.pts[0][0] - p.pts[0][0], q.pts[0][1] - p.pts[0][1]];
  const l = Math.hypot(dx, dy) || 1e-6;
  if (l > p.r + q.r) return;
  const [nx, ny] = [dx / l, dy / l];
  out.push({
    x: p.pts[0][0] + nx * p.r,
    y: p.pts[0][1] + ny * p.r,
    nx,
    ny,
    deep: p.r + q.r - l,
    f: 0,
  });
}

const turnTo = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class World {
  bodies: Body[] = [];
  walls: Body[] = [];
  hand: Hand | null = null;
  asleep = true;
  /** Called with the strength of every new knock. */
  onKnock?: (force: number) => void;
  private hits: Hit[] = [];
  private known = new Map<number, { jn: number; jt: number }>();
  private quiet = 0;

  setWalls(left: number, right: number) {
    const slab = (id: number, x0: number, y0: number, x1: number, y1: number) => {
      const w = makeBody(
        id,
        [
          convex([
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ]),
        ],
        true,
      );
      w.reach = 1e4;
      place(w);
      return w;
    };
    this.walls = [
      slab(-1, left - 60, -20, right + 60, 0),
      slab(-2, left - 20, -20, left, 400),
      slab(-3, right, -20, right + 20, 400),
    ];
  }

  wake() {
    this.asleep = false;
    this.quiet = 0;
  }

  /** The topmost body under a point, with a little help for small fingers. */
  at(x: number, y: number, near = 0.15) {
    let best: Body | null = null;
    let score = near;
    for (const b of this.bodies) {
      if (b.ghost || Math.hypot(b.x - x, b.y - y) > b.reach + near) continue;
      place(b);
      for (const p of b.now) {
        let d = -Infinity;
        if (p.r) d = Math.hypot(p.pts[0][0] - x, p.pts[0][1] - y) - p.r;
        else
          p.normals.forEach(([nx, ny], i) => {
            d = Math.max(d, nx * (x - p.pts[i][0]) + ny * (y - p.pts[i][1]));
          });
        if (d < score) {
          score = d;
          best = b;
        }
      }
    }
    return best;
  }

  grab(body: Body, x: number, y: number) {
    const [c, s] = [Math.cos(-body.a), Math.sin(-body.a)];
    const [dx, dy] = [x - body.x, y - body.y];
    const quarter = Math.PI / 2;
    this.hand = {
      body,
      lx: c * dx - s * dy,
      ly: s * dx + c * dy,
      x,
      y,
      turn: Math.round(body.a / quarter) * quarter,
    };
    this.wake();
  }

  /** One frame of time, in seconds. */
  step(time: number) {
    if (this.asleep) return;
    const h = time / STEPS;
    for (let k = 0; k < STEPS; k++) this.small(h);
    let calm = !this.hand;
    for (const b of this.bodies)
      if (b.ghost || Math.hypot(b.vx, b.vy) > 0.06 || Math.abs(b.w) > 0.06) calm = false;
    this.quiet = calm ? this.quiet + time : 0;
    if (this.quiet > 0.4) {
      for (const b of this.bodies) b.vx = b.vy = b.w = 0;
      this.asleep = true;
    }
  }

  private small(h: number) {
    for (const b of this.bodies) {
      if (b.ghost) continue;
      b.vy += GRAVITY * h;
      b.vx *= 1 - 0.1 * h;
      b.w *= 1 - (b.parts.length === 1 && isRound(b.parts[0]) ? 1.6 : 0.4) * h;
    }
    if (this.hand) this.pull(this.hand, h);
    this.meet(h);
    for (const c of this.hits) this.push(c, c.jn * c.nx - c.jt * c.ny, c.jn * c.ny + c.jt * c.nx);
    for (let k = 0; k < TURNS; k++) for (const c of this.hits) this.solve(c);
    this.known.clear();
    for (const c of this.hits) this.known.set(c.key, c);
    for (const b of this.bodies) {
      if (b.ghost) continue;
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.a += b.w * h;
    }
  }

  /** The hand is a stiff spring that also rights the block it holds. */
  private pull(hand: Hand, h: number) {
    const b = hand.body;
    const [c, s] = [Math.cos(b.a), Math.sin(b.a)];
    const [rx, ry] = [c * hand.lx - s * hand.ly, s * hand.lx + c * hand.ly];
    const [ex, ey] = [hand.x - b.x - rx, hand.y - b.y - ry];
    const far = Math.hypot(ex, ey);
    const pace = Math.min(1, 34 / (far * 16 || 1)) * 16;
    const soft = 1 - Math.exp(-h * 34);
    b.vx += (ex * pace - b.vx) * soft;
    b.vy += (ey * pace - b.vy) * soft - GRAVITY * h;
    b.w += (turnTo(b.a, hand.turn) * 12 - b.w) * (1 - Math.exp(-h * 22));
  }

  private meet(h: number) {
    this.hits = [];
    for (const b of this.bodies) if (!b.ghost) place(b);
    const all = this.bodies;
    for (let i = 0; i < all.length; i++) {
      const b = all[i];
      if (b.ghost) continue;
      for (const w of this.walls) this.pair(w, b, h);
      for (let j = i + 1; j < all.length; j++) {
        const c = all[j];
        if (c.ghost || Math.hypot(b.x - c.x, b.y - c.y) > b.reach + c.reach) continue;
        this.pair(b, c, h);
      }
    }
  }

  private pair(a: Body, b: Body, h: number) {
    for (let i = 0; i < a.now.length; i++)
      for (let j = 0; j < b.now.length; j++) {
        const [p, q] = [a.now[i], b.now[j]];
        const touch: Touch[] = [];
        if (p.r && q.r) rounds(p, q, touch);
        else if (q.r) roundPolygon(p, q, touch, 1);
        else if (p.r) roundPolygon(q, p, touch, -1);
        else polygons(p, q, touch);
        for (const t of touch) {
          const key = (((a.id + 4) * 64 + b.id + 4) * 64 + i * 8 + j) * 4096 + t.f;
          const old = this.known.get(key);
          const [ax, ay] = [t.x - a.x, t.y - a.y];
          const [bx, by] = [t.x - b.x, t.y - b.y];
          const an = a.m ? ax * t.ny - ay * t.nx : 0;
          const bn = bx * t.ny - by * t.nx;
          const at = a.m ? ax * t.nx + ay * t.ny : 0;
          const bt = bx * t.nx + by * t.ny;
          const m = a.m + b.m;
          const fast =
            (b.vx - b.w * by - a.vx + a.w * ay) * t.nx + (b.vy + b.w * bx - a.vy - a.w * ax) * t.ny;
          if (!old && fast < -1.5) this.onKnock?.(-fast);
          this.hits.push({
            a,
            b,
            key,
            x: t.x,
            y: t.y,
            nx: t.nx,
            ny: t.ny,
            deep: t.deep,
            jn: old?.jn ?? 0,
            jt: old?.jt ?? 0,
            mn: 1 / (m + an * an * a.i + bn * bn * b.i),
            mt: 1 / (m + at * at * a.i + bt * bt * b.i),
            back:
              Math.min(4, (0.16 / h) * Math.max(0, t.deep - 0.004)) +
              (fast < -1.5 ? -fast * Math.max(a.bounce, b.bounce) : 0),
          });
        }
      }
  }

  private push(c: Hit, px: number, py: number) {
    const { a, b } = c;
    a.vx -= px * a.m;
    a.vy -= py * a.m;
    a.w -= ((c.x - a.x) * py - (c.y - a.y) * px) * a.i;
    b.vx += px * b.m;
    b.vy += py * b.m;
    b.w += ((c.x - b.x) * py - (c.y - b.y) * px) * b.i;
  }

  private solve(c: Hit) {
    const { a, b, nx, ny } = c;
    const speed = () => [
      b.vx - b.w * (c.y - b.y) - a.vx + a.w * (c.y - a.y),
      b.vy + b.w * (c.x - b.x) - a.vy - a.w * (c.x - a.x),
    ];
    let [vx, vy] = speed();
    const jn = Math.max(0, c.jn - c.mn * (vx * nx + vy * ny - c.back));
    this.push(c, (jn - c.jn) * nx, (jn - c.jn) * ny);
    c.jn = jn;
    [vx, vy] = speed();
    const most = GRIP * c.jn;
    const jt = Math.min(most, Math.max(-most, c.jt - c.mt * (-vx * ny + vy * nx)));
    this.push(c, -(jt - c.jt) * ny, (jt - c.jt) * nx);
    c.jt = jt;
  }
}
