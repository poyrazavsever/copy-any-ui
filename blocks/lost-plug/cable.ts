export type Point = { x: number; y: number };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Even steps along a smooth line through `through`. */
export function lay(through: Point[], count: number): { points: Point[]; step: number } {
  const fine: Point[] = [];
  for (let i = 0; i < through.length - 1; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(
      (k) => through[clamp(i + k, 0, through.length - 1)] as Point,
    );
    for (let j = 0; j < 24; j++) {
      const t = j / 24;
      const mix = (p: number, q: number, r: number, u: number) =>
        0.5 *
        (2 * q +
          (r - p) * t +
          (2 * p - 5 * q + 4 * r - u) * t * t +
          (3 * q - p - 3 * r + u) * t ** 3);
      fine.push({ x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) });
    }
  }
  fine.push(through[through.length - 1]);
  const run = [0];
  for (let i = 1; i < fine.length; i++)
    run.push(run[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
  const step = run[run.length - 1] / (count - 1);
  let k = 0;
  const points = Array.from({ length: count }, (_, i) => {
    const want = Math.min(run[run.length - 1], i * step);
    while (k < run.length - 2 && run[k + 1] < want) k++;
    const t = clamp((want - run[k]) / (run[k + 1] - run[k] || 1), 0, 1);
    return {
      x: fine[k].x + (fine[k + 1].x - fine[k].x) * t,
      y: fine[k].y + (fine[k + 1].y - fine[k].y) * t,
    };
  });
  return { points, step };
}

/**
 * A cable lying on a table, seen from above: Verlet points at a fixed distance, slowed by the
 * table, too stiff to fold sharply. Both ends are held,
 * and it leaves the plug straight.
 */
export class Cable {
  now: Point[];
  old: Point[];
  /** Nothing slides below this line, except the first bit that comes from there. */
  low = Number.POSITIVE_INFINITY;
  constructor(
    points: Point[],
    readonly step: number,
  ) {
    this.now = points.map((p) => ({ ...p }));
    this.old = points.map((p) => ({ ...p }));
  }

  get length() {
    return this.step * (this.now.length - 1);
  }

  /** Moves on by a 120th of a second. Returns how far the liveliest point went. */
  tick(end: Point, lead: Point, grabbed: { i: number; to: Point } | null) {
    const { now, old, step } = this;
    const last = now.length - 1;
    let most = 0;
    for (let i = 1; i < last - 1; i++) {
      const p = now[i];
      const vx = (p.x - old[i].x) * 0.93;
      const vy = (p.y - old[i].y) * 0.93;
      old[i].x = p.x;
      old[i].y = p.y;
      // Friction: slow points stay where they lie.
      if (Math.abs(vx) + Math.abs(vy) > 0.02) {
        p.x += vx;
        p.y += vy;
      }
    }
    now[last].x = end.x;
    now[last].y = end.y;
    now[last - 1].x = lead.x;
    now[last - 1].y = lead.y;
    if (grabbed) {
      const p = now[grabbed.i];
      p.x += (grabbed.to.x - p.x) * 0.25;
      p.y += (grabbed.to.y - p.y) * 0.25;
    }
    for (let round = 0; round < 16; round++) {
      for (let i = 0; i < last; i++) this.hold(i, i + 1, step, false);
      for (let i = 0; i < last - 1; i++) this.hold(i, i + 2, step * 1.86, true);
      for (let i = 0; i < last - 4; i += 1) this.hold(i, i + 5, step * 3.3, true);
    }
    for (let i = 8; i < last - 1; i++) now[i].y = Math.min(now[i].y, this.low);
    for (let i = 1; i < last - 1; i++)
      most = Math.max(most, Math.abs(now[i].x - old[i].x) + Math.abs(now[i].y - old[i].y));
    return most;
  }

  private hold(i: number, j: number, want: number, least: boolean) {
    const a = this.now[i];
    const b = this.now[j];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 0.001;
    if (least && d >= want) return;
    const last = this.now.length - 1;
    const wa = i === 0 || i >= last - 1 ? 0 : 1;
    const wb = j >= last - 1 ? 0 : 1;
    if (!(wa + wb)) return;
    const pull = ((d - want) / d / (wa + wb)) * (least ? 0.35 : 1);
    a.x += dx * pull * wa;
    a.y += dy * pull * wa;
    b.x -= dx * pull * wb;
    b.y -= dy * pull * wb;
  }

  path() {
    const p = this.now;
    let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
    for (let i = 1; i < p.length - 1; i++)
      d += `Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${((p[i].x + p[i + 1].x) / 2).toFixed(1)} ${((p[i].y + p[i + 1].y) / 2).toFixed(1)}`;
    const e = p[p.length - 1];
    return `${d}L${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
  }

  nearest(q: Point) {
    let best = 1;
    let far = Number.POSITIVE_INFINITY;
    this.now.forEach((p, i) => {
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < far && i > 1 && i < this.now.length - 2) {
        far = d;
        best = i;
      }
    });
    return best;
  }
}
