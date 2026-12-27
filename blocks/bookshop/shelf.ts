import { PLANS, type Rest, type Size, settle } from "./plan";

type Body = Rest & { fall: number; drop: number; goal: Rest };

const GRAVITY = 46; // radians per second squared, for a book that tips over
const BOUNCE = 0.26;

/** Moves the books on the shelf: they tip into a gap, knock against each other and stand up again. */
export class Shelf {
  size: Size = "a";
  private bodies = new Map<string, Body>();
  private spines = new Map<string, HTMLElement>();
  private gone = new Set<string>();
  private frame = 0;
  private last = 0;
  calm = false;

  constructor() {
    this.reset("a");
  }

  reset(size: Size) {
    this.size = size;
    const rest = settle(PLANS[size], (id) => !this.gone.has(id));
    for (const [id, goal] of Object.entries(rest))
      this.bodies.set(id, { ...goal, fall: 0, drop: 0, goal });
    for (const [id, node] of this.spines) this.write(id, node);
  }

  add(id: string, node: HTMLElement | null) {
    if (node) this.spines.set(id, node);
    else this.spines.delete(id);
  }

  spine(id: string) {
    return this.spines.get(id);
  }

  /** Size of a book on the shelf, in pixels, and how it leans right now. */
  measure(id: string) {
    const node = this.spines.get(id);
    if (!node) return;
    const box = node.getBoundingClientRect();
    return {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      d: node.offsetWidth,
      h: node.offsetHeight,
      angle: this.bodies.get(id)?.angle ?? 0,
    };
  }

  has(id: string) {
    return !this.gone.has(id);
  }

  /** Take a book out (the others close up) or make room for it again. */
  take(id: string, out: boolean) {
    if (this.gone.has(id) === out) return;
    if (out) this.gone.add(id);
    else this.gone.delete(id);
    const rest = settle(PLANS[this.size], (b) => !this.gone.has(b));
    for (const [key, goal] of Object.entries(rest)) {
      const body = this.bodies.get(key);
      if (!body) this.bodies.set(key, { ...goal, fall: 0, drop: 0, goal });
      else {
        body.goal = goal;
        // The book itself is not on the shelf yet: its place is simply there.
        if (key === id) {
          Object.assign(body, goal, { fall: 0, drop: 0 });
          const node = this.spines.get(id);
          if (node) this.write(id, node);
        }
      }
    }
    if (this.calm) {
      this.reset(this.size);
      return;
    }
    this.run();
  }

  private run() {
    if (this.frame) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - this.last) / 1000);
      this.last = now;
      let busy = false;
      for (const [id, body] of this.bodies) {
        if (this.gone.has(id) || !this.step(body, dt)) continue;
        busy = true;
        const node = this.spines.get(id);
        if (node) this.write(id, node);
      }
      this.frame = busy ? requestAnimationFrame(tick) : 0;
    };
    this.frame = requestAnimationFrame(tick);
  }

  private step(b: Body, dt: number) {
    const { goal } = b;
    const turn = goal.angle - b.angle;
    const down = goal.y - b.y;
    const along = goal.x - b.x;
    if (
      Math.abs(turn) < 0.0006 &&
      Math.abs(down) < 0.2 &&
      Math.abs(along) < 0.15 &&
      !b.fall &&
      !b.drop
    ) {
      const moved = b.x !== goal.x || b.y !== goal.y || b.angle !== goal.angle;
      Object.assign(b, goal);
      return moved;
    }
    const tips = Math.abs(goal.angle) > Math.abs(b.angle);
    if (tips || (b.fall && Math.sign(b.fall) !== Math.sign(turn))) {
      // Falling: it gains speed, hits its neighbour and bounces a little.
      b.fall += Math.sign(goal.angle || turn) * GRAVITY * (0.2 + Math.abs(b.angle) * 3) * dt;
      b.angle += b.fall * dt;
      if ((goal.angle - b.angle) * turn <= 0) {
        b.angle = goal.angle;
        b.fall = Math.abs(b.fall) < 0.16 ? 0 : -b.fall * BOUNCE;
      }
    } else {
      b.fall = 0;
      b.angle += turn * (1 - Math.exp(-13 * dt));
      if (Math.abs(goal.angle - b.angle) < 0.0006) b.angle = goal.angle;
    }
    if (down < -0.2 && Math.abs(goal.angle) > 1) {
      b.drop -= 1500 * dt;
      b.y += b.drop * dt;
      if (b.y <= goal.y) {
        b.y = goal.y;
        b.drop = Math.abs(b.drop) < 60 ? 0 : -b.drop * 0.2;
      }
    } else {
      b.drop = 0;
      b.y += down * (1 - Math.exp(-15 * dt));
    }
    b.x += along * (1 - Math.exp(-15 * dt));
    return true;
  }

  private write(id: string, node: HTMLElement) {
    const b = this.bodies.get(id);
    if (!b) return;
    node.style.setProperty("--x", b.x.toFixed(2));
    node.style.setProperty("--y", b.y.toFixed(2));
    node.style.setProperty("--r", b.angle.toFixed(4));
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
}
