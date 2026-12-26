import { type Build, box, builds, partsOf } from "./blocks";
import { type Item, Painter } from "./painter";
import { type Body, makeBody, World } from "./physics";
import { frames } from "./scenes";
import { dress, loadShapes, paintsOf } from "./set";

/* The hero's blocks: the world, the painter, one loop that only runs while something moves. */

type Flight = {
  body: Body;
  from: [number, number, number];
  to: [number, number, number];
  wait: number;
  time: number;
  high: number;
  after?: () => void;
};

const BALL = box.findIndex((p) => p.shape === "ball");
const PUSH = 42;

/** How far a block may be turned before it looks the same again. */
const same = (shape: string) =>
  shape === "cube" ? Math.PI / 2 : /brick|plank|beam|column/.test(shape) ? Math.PI : Math.PI * 2;

export const nameOf = (id: number) => {
  const { shape, paint } = box[id];
  return `${paint === "maple" ? "plain" : paint} ${shape}`;
};

export function newWorld(build: Build) {
  const world = new World();
  world.bodies = box.map((piece, i) => {
    const body = makeBody(i, partsOf(piece.shape), false, i === BALL ? 5 : 1);
    [body.x, body.y, body.a = 0] = builds[build][i];
    if (i === BALL) body.bounce = 0.25;
    return body;
  });
  return world;
}

/** Throws the ball in from the left. */
export function roll(world: World, left: number) {
  const ball = world.bodies[BALL];
  Object.assign(ball, { x: left + 0.8, y: 0.62, vx: PUSH, vy: 13, w: -14, ghost: false });
  world.wake();
}

export class Toy {
  readonly world: World;
  private painter: Painter;
  private paints: ReturnType<typeof paintsOf>;
  private flights: Flight[] = [];
  private lift: number[] = box.map(() => 0);
  private raf = 0;
  private last = 0;
  private seen = true;
  private size: ResizeObserver;
  private sight: IntersectionObserver;
  private unit = 1;
  private left = 0;
  private top = 0;
  chosen = -1;

  constructor(
    private canvas: HTMLCanvasElement,
    /** The still picture: its box says where one unit is. */
    private still: HTMLElement,
    private calm: boolean,
    /** Tells where the chosen block is, in pixels. */
    private onRing: (x: number, y: number, r: number) => void,
    start: Build,
  ) {
    const paints = paintsOf(canvas);
    this.paints = paints;
    this.painter = new Painter(canvas, "floor", { shade: paints.shade, bare: paints.maple });
    if (!this.painter.quick) {
      this.painter.close();
      throw new Error("too slow for this");
    }
    loadShapes(this.painter);
    this.world = newWorld(start);
    this.size = new ResizeObserver(() => this.measure());
    this.size.observe(canvas);
    this.size.observe(still);
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      if (this.seen) this.go();
    });
    this.sight.observe(canvas);
    document.addEventListener("visibilitychange", this.go);
    this.measure();
  }

  close() {
    cancelAnimationFrame(this.raf);
    this.size.disconnect();
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.go);
    this.painter.close();
  }

  get lost() {
    return this.painter.lost;
  }

  /** Page pixels to units. */
  point(clientX: number, clientY: number): [number, number] {
    const r = this.canvas.getBoundingClientRect();
    return [(clientX - r.left - this.left) / this.unit, (this.top - (clientY - r.top)) / this.unit];
  }

  grab(id: number, x: number, y: number) {
    this.world.grab(this.world.bodies[id], x, y);
    this.go();
  }

  /** Moves the hand, but keeps it inside the room. */
  move(x: number, y: number) {
    const { hand } = this.world;
    if (!hand) return;
    const [l, r] = this.edges();
    hand.x = Math.min(r - 0.4, Math.max(l + 0.4, x));
    hand.y = Math.min(this.top / this.unit - 0.4, Math.max(0.2, y));
    this.go();
  }

  turn() {
    if (this.world.hand) this.world.hand.turn -= Math.PI / 2;
    this.go();
  }

  drop() {
    this.world.hand = null;
    this.world.wake();
    this.go();
  }

  build(name: Build) {
    this.world.hand = null;
    if (this.calm) {
      this.world.bodies.forEach((b, i) => {
        [b.x, b.y, b.a = 0] = builds[name][i];
        b.vx = b.vy = b.w = 0;
        b.ghost = false;
      });
      this.world.asleep = true;
      this.paint();
      return;
    }
    const order = builds[name]
      .map((spot, i) => ({ spot, i }))
      .sort((p, q) => p.spot[1] - q.spot[1] || p.spot[0] - q.spot[0]);
    this.flights = order.map(({ spot, i }, k) => {
      const body = this.world.bodies[i];
      const [x, y, a = 0] = spot;
      const step = same(box[i].shape);
      const end = a + Math.round((body.a - a) / step) * step;
      body.ghost = true;
      body.vx = body.vy = body.w = 0;
      const far = Math.hypot(body.x - x, body.y - y);
      return {
        body,
        from: [body.x, body.y, body.a],
        to: [x, y + 0.03, end],
        wait: k * 0.05,
        time: 0.5 + Math.min(0.35, far * 0.035),
        high: 0.5 + far * 0.16,
      };
    });
    this.go();
  }

  ball() {
    const [left] = this.edges();
    if (this.calm) {
      roll(this.world, left);
      for (let i = 0; i < 900 && !this.world.asleep; i++) this.world.step(1 / 60);
      this.paint();
      return;
    }
    const body = this.world.bodies[BALL];
    for (const f of this.flights) land(f);
    body.ghost = true;
    this.flights = [
      {
        body,
        from: [body.x, body.y, body.a],
        to: [left - 1, 1.4, body.a + 6],
        wait: 0,
        time: 0.55,
        high: 1.6,
        after: () => roll(this.world, left),
      },
    ];
    this.go();
  }

  /** Left and right edge of what can be seen, in units. */
  private edges() {
    const w = this.canvas.clientWidth;
    return [Math.min(-6.6, -this.left / this.unit), Math.max(7, (w - this.left) / this.unit - 0.1)];
  }

  private measure() {
    const c = this.canvas.getBoundingClientRect();
    const s = this.still.getBoundingClientRect();
    const [l, r, , up] = frames.hero.box;
    if (!c.width || !s.width) return;
    this.unit = s.width / (r - l);
    this.left = s.left - c.left - l * this.unit;
    this.top = s.top - c.top + up * this.unit;
    const [from, to] = this.edges();
    this.world.setWalls(from, to);
    if (this.world.bodies.some((b) => b.x < from || b.x > to)) this.world.wake();
    this.paint();
    this.go();
  }

  private go = () => {
    if (this.raf || !this.seen || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.seen || document.hidden || this.painter.lost) return;
    const time = Math.min(0.034, (now - this.last) / 1000);
    this.last = now;
    this.fly(time);
    if (this.flights.length) this.world.wake();
    for (let left = time; left > 1e-4; left -= 1 / 60) this.world.step(Math.min(left, 1 / 60));
    let lifting = false;
    const held = this.world.hand?.body.id;
    this.lift = this.lift.map((z, i) => {
      const goal = i === held ? 0.55 : 0;
      const next = goal + (z - goal) * Math.exp(-time * 16);
      if (Math.abs(next - goal) < 0.004) return goal;
      lifting = true;
      return next;
    });
    this.paint();
    if (!this.world.asleep || this.flights.length || lifting)
      this.raf = requestAnimationFrame(this.frame);
  };

  private fly(time: number) {
    for (const f of this.flights) {
      f.wait -= time;
      if (f.wait > 0) continue;
      const t = Math.min(1, -f.wait / f.time);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      const arc = Math.sin(Math.PI * e) * f.high;
      f.body.x = f.from[0] + (f.to[0] - f.from[0]) * e;
      f.body.y = f.from[1] + (f.to[1] - f.from[1]) * e + arc;
      f.body.a = f.from[2] + (f.to[2] - f.from[2]) * e;
      this.lift[f.body.id] = Math.sin(Math.PI * e) * 1.4;
      if (t === 1) land(f);
    }
    this.flights = this.flights.filter((f) => f.body.ghost);
  }

  paint() {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || this.painter.lost) return;
    const items: Item[] = this.world.bodies.map((b, i) => ({
      ...dress(box[i], this.paints),
      x: b.x,
      y: b.y,
      a: b.a,
      z: this.lift[i],
    }));
    const { unit, left, top } = this;
    this.painter.draw(items, { width, height, unit, left, top, eye: frames.hero.eye });
    const b = this.world.bodies[this.chosen];
    if (b) this.onRing(left + b.x * unit, top - b.y * unit, b.reach * unit);
  }
}

function land(f: Flight) {
  [f.body.x, f.body.y, f.body.a] = f.to;
  f.body.vx = f.body.vy = f.body.w = 0;
  f.body.ghost = false;
  f.after?.();
}
