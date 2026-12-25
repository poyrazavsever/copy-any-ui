/*
 * A small rigid body world for boxes. Contacts keep their impulses between steps, which is what
 * lets a stack stand still instead of slowly creeping apart.
 */

export type Body = {
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  w: number;
  hw: number;
  hh: number;
  /** Inverse mass and inertia. */
  im: number;
  ii: number;
  /** Bodies that are not live are moved by hand and touch nothing. */
  live: boolean;
  /** A place across the floor to steer towards while falling, so the first pile lands neatly. */
  guide: number | null;
};

type Contact = {
  a: Body;
  b: Body | null;
  key: string;
  nx: number;
  ny: number;
  x: number;
  y: number;
  sep: number;
  jn: number;
  jt: number;
  mn: number;
  mt: number;
  aim: number;
  seen: number;
};

type Point = { x: number; y: number; id: string };

export const GRAVITY = 2700;
const STEP = 1 / 240;
const SLOP = 0.4;
const FRICTION = 0.62;
const BOUNCE = 0.16;

export function makeBody(hw: number, hh: number): Body {
  const mass = (hw * hh) / 4000;
  return {
    x: 0,
    y: 0,
    a: 0,
    vx: 0,
    vy: 0,
    w: 0,
    hw,
    hh,
    im: 1 / mass,
    ii: 3 / (mass * (hw * hw + hh * hh)),
    live: false,
    guide: null,
  };
}

function corners(b: Body): Point[] {
  const c = Math.cos(b.a);
  const s = Math.sin(b.a);
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([i, j], n) => ({
    x: b.x + c * b.hw * i - s * b.hh * j,
    y: b.y + s * b.hw * i + c * b.hh * j,
    id: `${n}`,
  }));
}

/** Cuts a segment to the side of a line where n·p <= limit. */
function clip(pts: Point[], nx: number, ny: number, limit: number, tag: string): Point[] {
  if (pts.length < 2) return [];
  const [p, q] = pts;
  const dp = nx * p.x + ny * p.y - limit;
  const dq = nx * q.x + ny * q.y - limit;
  const out: Point[] = [];
  if (dp <= 0) out.push(p);
  if (dq <= 0) out.push(q);
  if (dp * dq < 0) {
    const t = dp / (dp - dq);
    out.push({
      x: p.x + (q.x - p.x) * t,
      y: p.y + (q.y - p.y) * t,
      id: (dp > 0 ? p.id : q.id) + tag,
    });
  }
  return out;
}

export class World {
  bodies: Body[] = [];
  width = 1000;
  floor = 600;
  /** Called when something lands: place and speed of the hit. */
  onHit: (x: number, y: number, speed: number, a: Body, b: Body | null) => void = () => {};
  hold: { body: Body; lx: number; ly: number; x: number; y: number } | null = null;

  private contacts = new Map<string, Contact>();
  private tick = 0;
  private quiet = 0;

  wake() {
    this.quiet = 0;
  }
  get asleep() {
    return this.quiet > 0.5 && !this.hold;
  }
  forget() {
    this.contacts.clear();
  }

  advance(dt: number) {
    const n = Math.max(1, Math.round(dt / STEP));
    for (let i = 0; i < n; i++) this.step();
    let fastest = 0;
    for (const b of this.bodies)
      if (b.live) fastest = Math.max(fastest, Math.hypot(b.vx, b.vy), Math.abs(b.w) * 60);
    this.quiet = fastest < 9 ? this.quiet + dt : 0;
    if (this.asleep)
      for (const b of this.bodies) {
        b.vx = 0;
        b.vy = 0;
        b.w = 0;
      }
  }

  private touch(a: Body, b: Body | null, key: string, p: Point, nx: number, ny: number, d: number) {
    const id = `${key}:${p.id}`;
    const old = this.contacts.get(id);
    const c: Contact = old ?? {
      a,
      b,
      key: id,
      nx,
      ny,
      x: 0,
      y: 0,
      sep: 0,
      jn: 0,
      jt: 0,
      mn: 0,
      mt: 0,
      aim: 0,
      seen: 0,
    };
    c.nx = nx;
    c.ny = ny;
    c.x = p.x;
    c.y = p.y;
    c.sep = d;
    c.seen = this.tick;

    const rel = this.relative(c);
    const cross = (body: Body, x: number, y: number) => (p.x - body.x) * y - (p.y - body.y) * x;
    const mass = (x: number, y: number) =>
      1 / (a.im + a.ii * cross(a, x, y) ** 2 + (b ? b.im + b.ii * cross(b, x, y) ** 2 : 0));
    c.mn = mass(nx, ny);
    c.mt = mass(-ny, nx);
    c.aim = Math.min(220, (0.14 / STEP) * Math.max(0, -d - SLOP));
    const into = -(rel.x * nx + rel.y * ny);
    if (!old && into > 130) {
      c.aim = Math.max(c.aim, into * BOUNCE);
      this.onHit(p.x, p.y, into, a, b);
    }
    if (!old) this.contacts.set(id, c);
  }

  private relative(c: Contact) {
    const { a, b } = c;
    let x = -(a.vx - a.w * (c.y - a.y));
    let y = -(a.vy + a.w * (c.x - a.x));
    if (b) {
      x += b.vx - b.w * (c.y - b.y);
      y += b.vy + b.w * (c.x - b.x);
    }
    return { x, y };
  }

  private push(c: Contact, x: number, y: number) {
    const { a, b } = c;
    a.vx -= x * a.im;
    a.vy -= y * a.im;
    a.w -= a.ii * ((c.x - a.x) * y - (c.y - a.y) * x);
    if (b) {
      b.vx += x * b.im;
      b.vy += y * b.im;
      b.w += b.ii * ((c.x - b.x) * y - (c.y - b.y) * x);
    }
  }

  private pair(a: Body, b: Body, key: string) {
    const reach = Math.hypot(a.hw, a.hh) + Math.hypot(b.hw, b.hh);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (dx * dx + dy * dy > reach * reach) return;

    // The face with the least overlap separates the two.
    let best = Number.NEGATIVE_INFINITY;
    let ref = a;
    let nx = 0;
    let ny = 0;
    let face = "";
    for (const [r, o, sign, name] of [
      [a, b, 1, "a"],
      [b, a, -1, "b"],
    ] as const) {
      const c = Math.cos(r.a);
      const s = Math.sin(r.a);
      const oc = Math.cos(o.a);
      const os = Math.sin(o.a);
      for (const [ax, ay, half, axis] of [
        [c, s, r.hw, "x"],
        [-s, c, r.hh, "y"],
      ] as const) {
        const d = (dx * ax + dy * ay) * sign;
        const other = o.hw * Math.abs(oc * ax + os * ay) + o.hh * Math.abs(-os * ax + oc * ay);
        const gap = Math.abs(d) - half - other;
        if (gap > 0) return;
        // A small preference for the first face found keeps the choice from flickering.
        if (gap > best + (best === Number.NEGATIVE_INFINITY ? 0 : 0.6)) {
          best = gap;
          ref = r;
          const f = d < 0 ? -1 : 1;
          nx = ax * f;
          ny = ay * f;
          face = `${name}${axis}${f}`;
        }
      }
    }

    const inc = ref === a ? b : a;
    const pts = corners(inc);
    let edge = 0;
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 4; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % 4];
      const deep = (p.x + q.x) * nx + (p.y + q.y) * ny;
      if (deep < least) {
        least = deep;
        edge = i;
      }
    }
    const tx = -ny;
    const ty = nx;
    const onX = Math.abs(nx * Math.cos(ref.a) + ny * Math.sin(ref.a)) > 0.7;
    const half = onX ? ref.hh : ref.hw;
    const mid = ref.x * tx + ref.y * ty;
    let cut = clip([pts[edge], pts[(edge + 1) % 4]], tx, ty, mid + half, "+");
    cut = clip(cut, -tx, -ty, half - mid, "-");
    const front = ref.x * nx + ref.y * ny + (onX ? ref.hw : ref.hh);
    const flip = ref === a ? 1 : -1;
    for (const p of cut) {
      const d = p.x * nx + p.y * ny - front;
      if (d <= 0) this.touch(a, b, `${key}${face}`, p, nx * flip, ny * flip, d);
    }
  }

  private step() {
    this.tick++;
    const live = this.bodies.filter((b) => b.live);
    for (const b of live) {
      b.vy += GRAVITY * STEP;
      b.vx *= 0.9995;
      b.w *= 0.998;
      if (b.guide !== null) {
        b.vx += ((b.guide - b.x) * 160 - b.vx * 18) * STEP;
        b.w += (-b.a * 260 - b.w * 16) * STEP;
      }
    }

    const h = this.hold;
    if (h?.body.live) {
      const b = h.body;
      const c = Math.cos(b.a);
      const s = Math.sin(b.a);
      const rx = c * h.lx - s * h.ly;
      const ry = s * h.lx + c * h.ly;
      const cap = 3200;
      let wx = (h.x - b.x - rx) * 22;
      let wy = (h.y - b.y - ry) * 22;
      const fast = Math.hypot(wx, wy);
      if (fast > cap) {
        wx *= cap / fast;
        wy *= cap / fast;
      }
      const ex = wx - (b.vx - b.w * ry);
      const ey = wy - (b.vy + b.w * rx);
      const k11 = b.im + b.ii * ry * ry;
      const k22 = b.im + b.ii * rx * rx;
      const k12 = -b.ii * rx * ry;
      const det = k11 * k22 - k12 * k12;
      let jx = ((k22 * ex - k12 * ey) / det) * 0.35;
      let jy = ((k11 * ey - k12 * ex) / det) * 0.35;
      // A hand is strong, but not strong enough to push a box through the floor.
      const most = (60000 * STEP) / b.im;
      const j = Math.hypot(jx, jy);
      if (j > most) {
        jx *= most / j;
        jy *= most / j;
      }
      b.vx += jx * b.im;
      b.vy += jy * b.im;
      b.w += b.ii * (rx * jy - ry * jx);
      b.w *= 0.985;
    }

    for (const [i, a] of this.bodies.entries()) {
      if (!a.live) continue;
      for (let j = i + 1; j < this.bodies.length; j++)
        if (this.bodies[j].live) this.pair(a, this.bodies[j], `${i}-${j}`);
      for (const p of corners(a)) {
        const down = this.floor - p.y;
        if (down <= 0) this.touch(a, null, `${i}f`, p, 0, 1, down);
        if (p.x <= 0) this.touch(a, null, `${i}l`, p, -1, 0, p.x);
        const right = this.width - p.x;
        if (right <= 0) this.touch(a, null, `${i}r`, p, 1, 0, right);
      }
    }

    const list: Contact[] = [];
    for (const [key, c] of this.contacts) {
      if (c.seen !== this.tick) {
        this.contacts.delete(key);
        continue;
      }
      list.push(c);
      this.push(c, c.nx * c.jn - c.ny * c.jt, c.ny * c.jn + c.nx * c.jt);
    }
    for (let k = 0; k < 8; k++) {
      for (const c of list) {
        const r = this.relative(c);
        const along = r.x * -c.ny + r.y * c.nx;
        const limit = FRICTION * c.jn;
        const jt = Math.max(-limit, Math.min(limit, c.jt - along * c.mt));
        const dt = jt - c.jt;
        c.jt = jt;
        this.push(c, -c.ny * dt, c.nx * dt);

        const q = this.relative(c);
        const into = q.x * c.nx + q.y * c.ny;
        const jn = Math.max(0, c.jn + (c.aim - into) * c.mn);
        const dn = jn - c.jn;
        c.jn = jn;
        this.push(c, c.nx * dn, c.ny * dn);
      }
    }

    for (const b of live) {
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      b.a += b.w * STEP;
    }
  }
}
