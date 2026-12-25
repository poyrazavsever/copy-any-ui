export type Point = { x: number; y: number };
type End = Point & { vx: number; vy: number; goal: Point | null; stiff: number };

const COUNT = 22;

/** A heavy rubber cable: Verlet points under gravity, held at both ends until one lets go. */
export class Cord {
  now: Point[];
  old: Point[];
  ends: [End, End];
  length = 20;
  constructor(a: Point, b: Point) {
    this.now = Array.from({ length: COUNT }, (_, i) => {
      const t = i / (COUNT - 1);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    });
    this.old = this.now.map((p) => ({ ...p }));
    const end = (p: Point): End => ({ ...p, vx: 0, vy: 0, goal: p, stiff: 190 });
    this.ends = [end(a), end(b)];
  }

  /** One 120th of a second. `k` is the size of the panel. Returns the speed of the quickest point. */
  tick(k: number) {
    const { now, old, ends } = this;
    const dt = 1 / 120;
    const last = COUNT - 1;
    let most = 0;
    for (const e of ends) {
      if (!e.goal) continue;
      const damp = 1.7 * Math.sqrt(e.stiff);
      e.vx += ((e.goal.x - e.x) * e.stiff - e.vx * damp) * dt;
      e.vy += ((e.goal.y - e.y) * e.stiff - e.vy * damp) * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      most = Math.max(most, Math.hypot(e.vx, e.vy) * dt);
    }
    const [a, b] = ends;
    if (a.goal && b.goal) {
      const want = Math.hypot(a.x - b.x, a.y - b.y) * 1.045 + 70 * k;
      this.length += (want - this.length) * 0.07;
    }
    const step = this.length / last;
    const free = !a.goal && !b.goal;
    now.forEach((p, i) => {
      const slow = free ? 0.995 : 0.972;
      const vx = (p.x - old[i].x) * slow;
      const vy = (p.y - old[i].y) * slow;
      old[i].x = p.x;
      old[i].y = p.y;
      p.x += vx;
      p.y += vy + 2100 * k * dt * dt;
    });
    const pin = () => {
      if (a.goal) {
        now[0].x = a.x;
        now[0].y = a.y;
      }
      if (b.goal) {
        now[last].x = b.x;
        now[last].y = b.y;
      }
    };
    for (let round = 0; round < 14; round++) {
      pin();
      for (let i = 0; i < last; i++) this.hold(i, i + 1, step, false);
      for (let i = 0; i < last - 2; i++) this.hold(i, i + 3, step * 2.72, true);
    }
    pin();
    now.forEach((p, i) => {
      most = Math.max(most, Math.abs(p.x - old[i].x) + Math.abs(p.y - old[i].y));
    });
    return most;
  }

  private hold(i: number, j: number, want: number, least: boolean) {
    const a = this.now[i];
    const b = this.now[j];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 0.001;
    if (least && d >= want) return;
    const wa = i === 0 && this.ends[0].goal ? 0 : 1;
    const wb = j === COUNT - 1 && this.ends[1].goal ? 0 : 1;
    if (!(wa + wb)) return;
    const pull = ((d - want) / d / (wa + wb)) * (least ? 0.4 : 1);
    a.x += dx * pull * wa;
    a.y += dy * pull * wa;
    b.x -= dx * pull * wb;
    b.y -= dy * pull * wb;
  }

  settle(k: number) {
    for (const e of this.ends) if (e.goal) Object.assign(e, e.goal, { vx: 0, vy: 0 });
    for (let i = 0; i < 500; i++) this.tick(k);
    this.old = this.now.map((p) => ({ ...p }));
  }

  path() {
    const p = this.now;
    const n = (v: number) => v.toFixed(1);
    let d = `M${n(p[0].x)} ${n(p[0].y)}`;
    for (let i = 1; i < p.length - 1; i++)
      d += `Q${n(p[i].x)} ${n(p[i].y)} ${n((p[i].x + p[i + 1].x) / 2)} ${n((p[i].y + p[i + 1].y) / 2)}`;
    const e = p[p.length - 1];
    return `${d}L${n(e.x)} ${n(e.y)}`;
  }
}
