import { type Point, type Ring, rings } from "./letters";

const G = 1150;
const STEP = 1 / 480;
const FLIGHT = 0.6;

/** One letter made of rubber: points that want their old shape back, turned any way round. */
export class Soft {
  x: Float64Array;
  y: Float64Array;
  px: Float64Array;
  py: Float64Array;
  /** The shape at rest, around its middle. */
  qx: Float64Array;
  qy: Float64Array;
  starts: number[] = [];
  corner: boolean[] = [];
  /** Points of the outer edge: only these bump into things. */
  edge: number;
  home: Point;
  c: Point;
  a = 0;
  m = [1, 0, 0, 1];
  held = true;
  /** On the way back letters pass through each other, so that nobody gets stuck. */
  ghost = false;
  jump: { t: number; from: Point; a: number } | null = null;
  /** Seconds until it leaves the ground. */
  wait = -1;
  squash = 0;
  sv = 0;
  box = { l: 0, r: 0, t: 0, b: 0 };

  constructor(d: string, at: Point) {
    const all: Ring[] = rings(d);
    const flat = all.flat();
    let n = 0;
    for (const r of all) {
      this.starts.push(n);
      n += r.length;
    }
    this.starts.push(n);
    this.edge = all[0].length;
    this.corner = flat.map((p) => p.corner);
    const mx = flat.reduce((s, p) => s + p.x, 0) / n;
    const my = flat.reduce((s, p) => s + p.y, 0) / n;
    this.qx = Float64Array.from(flat, (p) => p.x - mx);
    this.qy = Float64Array.from(flat, (p) => p.y - my);
    this.home = { x: at.x + mx, y: at.y + my };
    this.c = { ...this.home };
    this.x = this.qx.map((v) => v + this.home.x);
    this.y = this.qy.map((v) => v + this.home.y);
    this.px = this.x.slice();
    this.py = this.y.slice();
  }

  get flying() {
    return this.jump !== null;
  }

  speed() {
    let s = 0;
    for (let i = 0; i < this.x.length; i++)
      s = Math.max(s, Math.abs(this.x[i] - this.px[i]) + Math.abs(this.y[i] - this.py[i]));
    return s / STEP;
  }

  push(vx: number, vy: number, spin = 0) {
    for (let i = 0; i < this.x.length; i++) {
      this.px[i] -= (vx - spin * (this.y[i] - this.c.y)) * STEP;
      this.py[i] -= (vy + spin * (this.x[i] - this.c.x)) * STEP;
    }
  }

  /** Crouches, then springs to its place in the word. */
  leap(after: number) {
    this.wait = after + 0.13;
  }

  move() {
    const { x, y, px, py } = this;
    const pull = this.jump ? 0 : G * STEP * STEP;
    for (let i = 0; i < x.length; i++) {
      let dx = (x[i] - px[i]) * 0.9994;
      let dy = (y[i] - py[i]) * 0.9994 + pull;
      const d = Math.hypot(dx, dy);
      if (d > 3) {
        dx *= 3 / d;
        dy *= 3 / d;
      }
      px[i] = x[i];
      py[i] = y[i];
      x[i] += dx;
      y[i] += dy;
    }
    this.sv += (-this.squash * 520 - this.sv * 15) * STEP;
    this.squash += this.sv * STEP;
    if (this.wait >= 0) {
      this.wait -= STEP;
      if (this.wait < 0.13) this.squash += (0.26 - this.squash) * 0.035;
      if (this.wait < 0) {
        this.held = false;
        this.jump = { t: 0, from: { ...this.c }, a: this.a };
        this.sv = -5;
      }
    }
  }

  /** Back towards its own shape. */
  shape() {
    const { x, y, qx, qy } = this;
    const n = x.length;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < n; i++) {
      cx += x[i];
      cy += y[i];
    }
    cx /= n;
    cy /= n;
    let [xx, xy, yx, yy, a, b, d] = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const [rx, ry, ux, uy] = [x[i] - cx, y[i] - cy, qx[i], qy[i]];
      xx += rx * ux;
      xy += rx * uy;
      yx += ry * ux;
      yy += ry * uy;
      a += ux * ux;
      b += ux * uy;
      d += uy * uy;
    }
    const det = a * d - b * b;
    let m = [
      (xx * d - xy * b) / det,
      (xy * a - xx * b) / det,
      (yx * d - yy * b) / det,
      (yy * a - yx * b) / det,
    ];
    // Read from the stretched shape, or a squashed L would slowly fall over.
    const turn = Math.atan2(m[2] - m[1], m[0] + m[3]);
    this.a += Math.atan2(Math.sin(turn - this.a), Math.cos(turn - this.a));
    const flight = this.jump;
    if (flight) {
      flight.t += STEP;
      const t = Math.min(1, flight.t / FLIGHT);
      const { from } = flight;
      const high = Math.max(62, Math.abs(from.x - this.home.x) * 0.16 + 70);
      const top = Math.min(from.y, this.home.y) - high;
      // A throw that peaks above both ends.
      const up = Math.sqrt(from.y - top);
      const down = Math.sqrt(this.home.y - top);
      const s = t * (up + down) - up;
      const ease = t * t * (3 - 2 * t);
      const to = flight.a - Math.round(flight.a / (Math.PI * 2)) * Math.PI * 2;
      const want = {
        x: from.x + (this.home.x - from.x) * t,
        y: top + s * s,
        a: to * (1 - ease),
      };
      const [cos, sin] = [Math.cos(want.a), Math.sin(want.a)];
      for (let i = 0; i < n; i++) {
        x[i] += (want.x + cos * qx[i] - sin * qy[i] - x[i]) * 0.09;
        y[i] += (want.y + sin * qx[i] + cos * qy[i] - y[i]) * 0.09;
      }
      if (t === 1) {
        this.jump = null;
        this.held = true;
        this.a = 0;
        this.sv = 6.5;
      }
    }
    // Half stretched, half stiff: the stretched part is what makes it look soft.
    const size = Math.sqrt(Math.max(0.35, Math.min(2.2, Math.abs(m[0] * m[3] - m[1] * m[2]))));
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const soft = 0.55 / size;
    m = [
      m[0] * soft + cos * 0.45,
      m[1] * soft - sin * 0.45,
      m[2] * soft + sin * 0.45,
      m[3] * soft + cos * 0.45,
    ];
    this.m = m;
    this.c = { x: cx, y: cy };
    const low = 1 - this.squash;
    const wide = 1 + this.squash * 0.6;
    const keep = this.held ? 0.006 : 0;
    // Squashed against the floor, not around the middle.
    const sink = this.squash * 44;
    for (let i = 0; i < n; i++) {
      const gx = cx + (m[0] * qx[i] + m[1] * qy[i]) * wide;
      const gy = cy + (m[2] * qx[i] + m[3] * qy[i]) * low;
      x[i] += (gx - x[i]) * 0.045;
      y[i] += (gy - y[i]) * 0.045;
      if (keep) {
        x[i] += (this.home.x + qx[i] * wide - x[i]) * keep;
        y[i] += (this.home.y + sink + qy[i] * low - y[i]) * keep;
      }
    }
    if (
      this.held &&
      (Math.hypot(cx - this.home.x, cy - this.home.y) > 30 || Math.abs(this.a) > 0.42)
    )
      this.held = false;
  }

  walls(right: number, floor: number) {
    const { x, y, px } = this;
    const box = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 };
    for (let i = 0; i < x.length; i++) {
      if (y[i] > floor) {
        y[i] = floor;
        x[i] += (px[i] - x[i]) * 0.12;
      }
      if (x[i] < 0) x[i] = 0;
      if (x[i] > right) x[i] = right;
      if (x[i] < box.l) box.l = x[i];
      if (x[i] > box.r) box.r = x[i];
      if (y[i] < box.t) box.t = y[i];
      if (y[i] > box.b) box.b = y[i];
    }
    this.box = box;
  }

  has(p: Point) {
    const { x, y, edge } = this;
    let inside = false;
    for (let i = 0, j = edge - 1; i < edge; j = i++)
      if (y[i] > p.y !== y[j] > p.y && p.x < ((x[j] - x[i]) * (p.y - y[i])) / (y[j] - y[i]) + x[i])
        inside = !inside;
    return inside;
  }

  /** Pushes the points of `o` that are inside this letter out over the nearest edge. */
  meet(o: Soft) {
    const { x, y, edge, box } = this;
    if (o.box.l > box.r || o.box.r < box.l || o.box.t > box.b || o.box.b < box.t) return;
    for (let k = 0; k < o.edge; k++) {
      const p = { x: o.x[k], y: o.y[k] };
      if (p.x < box.l || p.x > box.r || p.y < box.t || p.y > box.b || !this.has(p)) continue;
      let best = 1e9;
      let [at, tx, ty, share] = [0, 0, 0, 0];
      for (let i = 0, j = edge - 1; i < edge; j = i++) {
        const [ex, ey] = [x[i] - x[j], y[i] - y[j]];
        const s = Math.max(
          0,
          Math.min(1, ((p.x - x[j]) * ex + (p.y - y[j]) * ey) / (ex * ex + ey * ey || 1)),
        );
        const [nx, ny] = [x[j] + ex * s, y[j] + ey * s];
        const d = (nx - p.x) ** 2 + (ny - p.y) ** 2;
        if (d < best) [best, at, tx, ty, share] = [d, i, nx, ny, s];
      }
      const [dx, dy] = [(tx - p.x) * 0.5, (ty - p.y) * 0.5];
      const j = (at || edge) - 1;
      // A little drag, so that they can lean on each other.
      const [rx, ry] = [o.x[k] - o.px[k], o.y[k] - o.py[k]];
      const [sx, sy] = [x[at] - this.px[at], y[at] - this.py[at]];
      o.x[k] += dx - (rx - sx) * 0.08;
      o.y[k] += dy - (ry - sy) * 0.08;
      x[at] -= dx * share;
      y[at] -= dy * share;
      x[j] -= dx * (1 - share);
      y[j] -= dy * (1 - share);
    }
  }

  /** Where a spot of the resting shape is now. */
  spot(q: Point): Point {
    const { m, c } = this;
    return { x: c.x + m[0] * q.x + m[1] * q.y, y: c.y + m[2] * q.x + m[3] * q.y };
  }

  trace(path: Path2D | CanvasRenderingContext2D) {
    const { x, y, starts, corner } = this;
    for (let r = 0; r < starts.length - 1; r++) {
      const from = starts[r];
      const n = starts[r + 1] - from;
      const id = (i: number) => from + ((i + n) % n);
      let first = 0;
      while (first < n - 1 && !corner[id(first)]) first++;
      const round = !corner[id(first)];
      const s = id(first);
      const e = id(first + 1);
      if (round) path.moveTo((x[s] + x[e]) / 2, (y[s] + y[e]) / 2);
      else path.moveTo(x[s], y[s]);
      for (let k = 1; k <= n; k++) {
        const i = id(first + k);
        const j = id(first + k + 1);
        if (corner[i]) path.lineTo(x[i], y[i]);
        else if (corner[j]) path.quadraticCurveTo(x[i], y[i], x[j], y[j]);
        else path.quadraticCurveTo(x[i], y[i], (x[i] + x[j]) / 2, (y[i] + y[j]) / 2);
      }
      path.closePath();
    }
  }
}

/** All letters on one floor. Lengths are in hundredths of a letter's height. */
export class Pile {
  grab: { body: Soft; q: Point; to: Point } | null = null;
  constructor(
    readonly all: Soft[],
    public right: number,
    public floor: number,
  ) {}

  step() {
    for (const b of this.all) b.move();
    const g = this.grab;
    if (g) {
      const { body } = g;
      const now = body.spot(g.q);
      const [dx, dy] = [g.to.x - now.x, g.to.y - now.y];
      for (let i = 0; i < body.x.length; i++) {
        const near = Math.exp(-((body.qx[i] - g.q.x) ** 2 + (body.qy[i] - g.q.y) ** 2) / 1500);
        const f = 0.012 + near * 0.05;
        body.x[i] += dx * f;
        body.y[i] += dy * f;
        // The hand is not a spring: it takes the swing out.
        body.px[i] += (body.x[i] - body.px[i]) * 0.02;
        body.py[i] += (body.y[i] - body.py[i]) * 0.02;
      }
    }
    for (const b of this.all) b.shape();
    if (this.all.every((b) => b.held && Math.hypot(b.c.x - b.home.x, b.c.y - b.home.y) < 5))
      for (const b of this.all) b.ghost = false;
    for (const a of this.all)
      for (const b of this.all)
        if (a !== b && !a.ghost && !b.ghost && !a.flying && !b.flying) a.meet(b);
    for (const b of this.all) b.walls(this.right, this.floor);
  }
}
export const STEPS = 1 / STEP;
