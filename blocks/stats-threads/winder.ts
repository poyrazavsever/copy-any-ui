import { type Figure, type Nail, TAIL } from "./thread";

type Look = { thread: string; shade: string; brass: string; glint: string };
type Hum = { size: number; age: number; rate: number };
type Pin = { at: Nail; size: number; wait: number; out: boolean };
type Bead = { x: number; y: number; px: number; py: number };

const BEADS = 9;
const BEAT = 1 / 120;
/** Room round the figure for the loose end and for threads that swing out, in CSS pixels. */
export const ROOM = { side: 24, top: 24, bottom: 90 };

/** Winds one figure on its nails. It draws only while something on it moves. */
export class Winder {
  private step: number;
  private goal: Figure | null = null;
  private speed = 0;
  private pace = 1;
  private wait = 0;
  private hums = new Map<number, Hum>();
  private pins: Pin[] = [];
  private tail: Bead[] = [];
  private clock = 0;
  private unit = 1;
  private dpr = 1;
  private restless = 0;
  private owed = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private now: Figure,
    private look: Look,
  ) {
    this.step = now.path.length - 1;
    this.pins = this.standing(now, 0);
  }

  private standing(f: Figure, from: number): Pin[] {
    return f.signs
      .slice(from)
      .flatMap((s) => s.nails.map((at) => ({ at, size: 1, wait: 0, out: false })));
  }

  resize(width: number, height: number, dpr: number) {
    this.dpr = dpr;
    this.unit = height / 100;
    this.canvas.width = Math.round((width + ROOM.side * 2) * dpr);
    this.canvas.height = Math.round((height + ROOM.top + ROOM.bottom) * dpr);
    this.hang();
    this.draw();
  }

  private hang() {
    const end = this.needle();
    const gap = (TAIL * this.unit) / (BEADS - 1);
    this.tail = Array.from({ length: BEADS }, (_, i) => {
      const x = end.x * this.unit;
      const y = end.y * this.unit + gap * i;
      return { x, y, px: x, py: y };
    });
  }

  private needle(): Nail {
    const { path } = this.now;
    const i = Math.min(path.length - 1, Math.floor(this.step));
    const a = path[i];
    const b = path[Math.min(path.length - 1, i + 1)];
    const t = this.step - i;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  /** How many steps the thread on the board shares with another figure. */
  private shared(next: Figure) {
    let same = 0;
    while (same < next.signs.length && this.now.signs[same]?.char === next.signs[same].char) same++;
    if (same === next.signs.length && same === this.now.signs.length) return next.path.length - 1;
    return Math.max(0, (next.from[same] ?? next.path.length) - 1);
  }

  /** Changes the figure. Can be called again at any moment; the thread turns round where it is. */
  set(next: Figure, wait: number, still: boolean) {
    if (still) {
      this.now = next;
      this.goal = null;
      this.step = next.path.length - 1;
      this.pins = this.standing(next, 0);
      this.hums.clear();
      this.hang();
      this.draw();
      return;
    }
    this.goal = next;
    this.wait = this.speed > 0 ? 0 : wait;
    const keep = this.shared(next);
    this.pace = Math.max(120, Math.max(0, this.step - keep) * 0.6 + (next.path.length - keep));
  }

  private swap(next: Figure) {
    let same = 0;
    while (same < next.signs.length && this.now.signs[same]?.char === next.signs[same].char) same++;
    const kept = next.signs.slice(0, same).reduce((n, s) => n + s.nails.length, 0);
    const standing = this.pins.filter((p) => !p.out);
    const leaving = standing.slice(kept).map((p, i) => ({ ...p, out: true, wait: i * 0.0006 }));
    const fresh = this.standing(next, same).map((p, i, all) => ({
      ...p,
      size: 0,
      wait: (i / all.length) * 0.55,
    }));
    this.pins = [
      ...standing.slice(0, kept),
      ...fresh,
      ...leaving,
      ...this.pins.filter((p) => p.out),
    ];
    this.now = next;
    this.goal = null;
    this.speed = 0;
  }

  /** Moves everything on by dt seconds. False when the board is at rest. */
  tick(dt: number) {
    this.clock += dt;
    let busy = false;
    if (this.wait > 0) {
      this.wait -= dt;
      busy = true;
    } else {
      const before = this.step;
      if (this.goal) {
        busy = true;
        const keep = this.shared(this.goal);
        this.speed += (this.pace * 2.6 - this.speed) * Math.min(1, dt * 9);
        this.step = Math.max(keep, this.step - this.speed * dt);
        if (this.step <= keep) this.swap(this.goal);
      } else if (this.step < this.now.path.length - 1) {
        busy = true;
        const left = this.now.path.length - 1 - this.step;
        /* The last nails are taken one by one. */
        const top = Math.min(this.pace * 1.05, 10 + left * 5);
        this.speed += (top - this.speed) * Math.min(1, dt * 7);
        this.step = Math.min(this.now.path.length - 1, this.step + this.speed * dt);
      } else this.speed = 0;
      for (let i = Math.ceil(before); i < this.step; i++) this.hum(i - 1, 0.035);
    }
    for (const [i, h] of this.hums) {
      h.age += dt;
      if (h.age > 1.5 || i >= Math.floor(this.step)) this.hums.delete(i);
    }
    let moving = false;
    this.pins = this.pins.filter((p) => {
      if (p.wait > 0) {
        p.wait -= dt;
        moving = true;
        return true;
      }
      const to = p.out ? 0 : 1;
      if (p.size !== to) {
        moving = true;
        p.size += Math.sign(to - p.size) * Math.min(Math.abs(to - p.size), dt * 6);
      }
      return !(p.out && p.size === 0);
    });
    /* The loose end runs on steps of its own length, so that it can come to rest. */
    this.owed = Math.min(0.05, this.owed + dt);
    let swing = false;
    for (; this.owed >= BEAT; this.owed -= BEAT) swing = this.swing(BEAT) || swing;
    if (busy || moving || this.hums.size > 0) this.restless = 0.2;
    this.restless -= dt;
    this.draw();
    return this.restless > 0 || swing;
  }

  /** The loose end: a short chain of beads that follows the needle. */
  private swing(dt: number) {
    const end = this.needle();
    const gap = (TAIL * this.unit) / (BEADS - 1);
    const hold = Math.exp(-dt * 3.4);
    let fast = 0;
    this.tail.forEach((b, i) => {
      if (i === 0) return;
      const vx = (b.x - b.px) * hold;
      const vy = (b.y - b.py) * hold;
      b.px = b.x;
      b.py = b.y;
      b.x += vx;
      b.y += vy + 2600 * dt * dt;
    });
    for (let round = 0; round < 10; round++) {
      this.tail[0].x = end.x * this.unit;
      this.tail[0].y = end.y * this.unit;
      for (let i = 1; i < BEADS; i++) {
        const a = this.tail[i - 1];
        const b = this.tail[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const long = Math.hypot(dx, dy) || 1;
        const off = (long - gap) / long;
        const share = i === 1 ? 1 : 0.5;
        b.x -= dx * off * share;
        b.y -= dy * off * share;
        if (i > 1) {
          a.x += dx * off * 0.5;
          a.y += dy * off * 0.5;
        }
      }
    }
    for (const b of this.tail.slice(1)) fast = Math.max(fast, Math.hypot(b.x - b.px, b.y - b.py));
    const foot = this.tail[BEADS - 1];
    return fast > 0.02 || Math.abs(foot.x - end.x * this.unit) > 0.5;
  }

  private hum(i: number, size: number) {
    const a = this.now.path[i];
    const b = this.now.path[i + 1];
    if (!a || !b) return;
    const long = Math.hypot(b.x - a.x, b.y - a.y) * this.unit;
    if (long < 14) return;
    this.hums.set(i, { size: size * long, age: 0, rate: 74 + 900 / long });
  }

  /** Plucks every thread between two points of the pointer (pixels of the figure). */
  pluck(x1: number, y1: number, x2: number, y2: number) {
    const u = this.unit;
    const way = Math.hypot(x2 - x1, y2 - y1);
    if (way < 1) return false;
    const [ax, ay, bx, by] = [x1 / u, y1 / u, x2 / u, y2 / u];
    const side = (p: Nail, q: Nail, x: number, y: number) =>
      (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x);
    let hit = false;
    for (let i = 0; i < Math.floor(this.step); i++) {
      const p = this.now.path[i];
      const q = this.now.path[i + 1];
      const s1 = side(p, q, ax, ay);
      const s2 = side(p, q, bx, by);
      if (s1 * s2 >= 0) continue;
      const m = { x: ax, y: ay };
      const n = { x: bx, y: by };
      if (side(m, n, p.x, p.y) * side(m, n, q.x, q.y) >= 0) continue;
      this.hum(i, Math.sign(s2 - s1) * Math.min(0.085, 0.03 + way * 0.003));
      hit = true;
    }
    return hit;
  }

  draw() {
    const c = this.canvas.getContext("2d");
    if (!c) return;
    const { unit: u, dpr } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(dpr, 0, 0, dpr, ROOM.side * dpr, ROOM.top * dpr);
    c.lineJoin = "round";
    c.lineCap = "round";
    const lines = this.lines();
    const wide = threadWidth(u);
    c.save();
    c.translate(0.8, 1.6);
    c.strokeStyle = this.look.shade;
    c.lineWidth = wide;
    for (const l of lines) c.stroke(l);
    c.restore();
    c.strokeStyle = this.look.thread;
    c.lineWidth = wide;
    for (const l of lines) c.stroke(l);
    const r = nailSize(u) / 2;
    const dots = (dx: number, dy: number, size: number, colour: string) => {
      c.fillStyle = colour;
      c.beginPath();
      for (const p of this.pins) {
        if (p.size <= 0) continue;
        /* A nail lands from a little above the board. */
        const s = r * size * (p.size < 1 ? 0.6 + p.size * 0.4 : 1);
        const y = p.at.y * u + dy - (1 - p.size) * 9;
        const x = p.at.x * u + dx;
        c.moveTo(x + s, y);
        c.arc(x, y, s, 0, 7);
      }
      c.fill();
    };
    dots(0.7, 1.2, 1, this.look.shade);
    dots(0, 0, 1, this.look.brass);
    dots(-r * 0.3, -r * 0.34, 0.42, this.look.glint);
  }

  /** The thread as a few shorter lines: one very long line is slow to paint. */
  private lines() {
    const { unit: u, now, step } = this;
    const out: Path2D[] = [];
    const last = Math.floor(step);
    let line = new Path2D();
    const start = now.path[0];
    line.moveTo(start.x * u, start.y * u);
    out.push(line);
    for (let i = 0; i < last; i++) {
      const a = now.path[i];
      const b = now.path[i + 1];
      if (i % 90 === 89) {
        line = new Path2D();
        line.moveTo(a.x * u, a.y * u);
        out.push(line);
      }
      const h = this.hums.get(i);
      if (h) {
        const swing = h.size * Math.exp(-h.age * 3.6) * Math.cos(h.age * h.rate);
        const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        line.quadraticCurveTo(
          ((a.x + b.x) / 2) * u + (-(b.y - a.y) / long) * swing * 2,
          ((a.y + b.y) / 2) * u + ((b.x - a.x) / long) * swing * 2,
          b.x * u,
          b.y * u,
        );
      } else line.lineTo(b.x * u, b.y * u);
    }
    const t = this.tail;
    /* While it winds, the thread trembles between the last nail and the needle. */
    const shake = this.speed > 0 ? Math.sin(this.clock * 130) * 1.6 : 0;
    const from = now.path[last];
    line.quadraticCurveTo(
      (from.x * u + t[0].x) / 2 + shake,
      (from.y * u + t[0].y) / 2 - shake,
      t[0].x,
      t[0].y,
    );
    for (let i = 1; i < t.length - 1; i++)
      line.quadraticCurveTo(t[i].x, t[i].y, (t[i].x + t[i + 1].x) / 2, (t[i].y + t[i + 1].y) / 2);
    line.lineTo(t[t.length - 1].x, t[t.length - 1].y);
    return out;
  }
}

/** Sizes in CSS pixels for a figure of `unit` pixels to the hundredth. The still uses the same. */
export const threadWidth = (unit: number) => Math.max(0.8, Math.min(1.7, 0.72 + unit * 0.12));
export const nailSize = (unit: number) => Math.max(2.1, Math.min(6, 1.2 + unit * 0.86));
