import { PATH, SPOTS } from "./board";

/* The camera, the walker and the squares. React draws the island once; everything that moves by the frame moves here. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const HOP = 0.44;
/** Close enough to read a square, as a part of the largest size of the island. */
const CLOSE = 0.82;

function onPath(s: number): [number, number] {
  const k = clamp((s - 1) * 4, 0, PATH.length - 1);
  const i = Math.min(PATH.length - 2, Math.floor(k));
  const [a, b] = [PATH[i], PATH[i + 1]];
  return [a[0] + (b[0] - a[0]) * (k - i), a[1] + (b[1] - a[1]) * (k - i)];
}

type Walk = { from: number; route: number[]; step: number; t: number; done: () => void };
type Spring = { y: number; v: number };

export class Stage {
  calm = false;
  private x = 0.5;
  private y = 0.5;
  private vx = 0;
  private vy = 0;
  private z = 0.5;
  private zTo = 0.5;
  private zMin = 0.5;
  private s = 10;
  private vs = 0;
  private sTo: number | null = null;
  private w = 1;
  private h = 1;
  private viewW = 1;
  private viewH = 1;
  private walk: Walk | null = null;
  private sinks = new Map<number, Spring>();
  private tiles: HTMLElement[];
  private clouds: { el: HTMLElement; x: number; y: number; lift: number }[];
  private mole: HTMLElement;
  private raf = 0;
  private last = 0;
  private seen = true;
  private awake = false;
  private drag: { id: number; x: number; y: number; far: boolean; t: number } | null = null;
  private off = new AbortController();
  private size: ResizeObserver;
  private sight: IntersectionObserver;

  constructor(
    private map: HTMLElement,
    private view: HTMLElement,
    private world: HTMLElement,
    private onWheelSquare: (n: number) => void,
  ) {
    this.tiles = [...world.querySelectorAll<HTMLElement>("[data-slab]")];
    this.clouds = [...world.querySelectorAll<HTMLElement>("[data-cloud]")].map((el) => ({
      el,
      x: Number(el.dataset.x),
      y: Number(el.dataset.y),
      lift: Number(el.dataset.lift),
    }));
    this.mole = world.querySelector<HTMLElement>("[data-mole]") as HTMLElement;
    this.measure();
    this.z = this.zTo = this.zMin;
    this.size = new ResizeObserver(() => {
      const whole = this.zTo <= this.zMin + 0.001;
      this.measure();
      if (whole) this.z = this.zTo = this.zMin;
      this.draw();
      this.wake();
    });
    this.size.observe(view);
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      if (this.seen) this.wake();
    });
    this.sight.observe(map);
    const o = { signal: this.off.signal };
    document.addEventListener("visibilitychange", () => this.wake(), o);
    map.addEventListener("pointerdown", this.down, o);
    window.addEventListener("pointermove", this.move, o);
    window.addEventListener("pointerup", this.up, o);
    window.addEventListener("pointercancel", this.up, o);
    map.addEventListener("pointerleave", () => !this.drag && this.sleep(), o);
    map.addEventListener("keydown", (e) => e.key === "Escape" && this.sleep(), o);
    // A drag that ends on a square is not a press on it.
    map.addEventListener("click", this.click, { ...o, capture: true });
    map.addEventListener("wheel", this.wheel, { ...o, passive: false });
    this.draw();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.off.abort();
    this.size.disconnect();
    this.sight.disconnect();
  }

  /** Glide along the spiral to a square. */
  goTo(n: number, close = true) {
    if (this.sTo === null) this.s = this.nearest();
    this.sTo = n;
    if (close) this.zTo = Math.max(this.zTo, CLOSE);
    if (this.calm) this.jump();
    this.wake();
  }
  zoom(by: number) {
    this.zTo = by === 0 ? this.zMin : clamp(this.zTo * by, this.zMin, 1);
    if (this.calm) this.jump();
    this.wake();
  }
  /** Hop over the squares of a throw, then call back. */
  hop(from: number, route: number[], wait: number, done: () => void) {
    if (this.calm) {
      this.stand(route[route.length - 1]);
      this.goTo(route[route.length - 1]);
      done();
      return;
    }
    this.goTo(from);
    this.walk = { from, route, step: 0, t: -wait, done };
    this.wake();
  }
  stand(n: number) {
    const [x, y] = SPOTS[n - 1];
    this.place(x, y, 0, 1);
  }

  private jump() {
    if (this.sTo !== null) {
      this.s = this.sTo;
      [this.x, this.y] = onPath(this.s);
    }
    this.z = this.zTo;
    this.vs = this.vx = this.vy = 0;
    const [mx, my] = this.room();
    this.x = clamp(this.x, 0.5 - mx, 0.5 + mx);
    this.y = clamp(this.y, 0.5 - my, 0.5 + my);
    this.draw();
  }
  private measure() {
    this.w = this.world.offsetWidth || 1;
    this.h = this.world.offsetHeight || 1;
    this.viewW = this.view.clientWidth;
    this.viewH = this.view.clientHeight;
    this.zMin = Number(getComputedStyle(this.world).getPropertyValue("--z")) || 0.5;
    this.zTo = clamp(this.zTo, this.zMin, 1);
  }
  /** How far the camera may leave the middle, so the island never slips out of sight. */
  private room(): [number, number] {
    const f = (size: number, view: number) =>
      Math.max(0, (size * this.z - view * 0.96) / 2 / (size * this.z));
    return [f(this.w, this.viewW), f(this.h, this.viewH)];
  }
  private nearest() {
    let best = 0;
    let far = 9;
    PATH.forEach(([x, y], i) => {
      const d = Math.hypot((x - this.x) * 1.28, y - this.y);
      if (d < far) [far, best] = [d, i];
    });
    return 1 + best / 4;
  }

  private sleep() {
    this.awake = false;
    delete this.map.dataset.awake;
  }
  private down = (e: PointerEvent) => {
    if (e.button || this.walk) return;
    this.awake = e.pointerType === "mouse";
    if (this.awake) this.map.dataset.awake = "";
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false, t: e.timeStamp };
  };
  private move = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.far && Math.hypot(dx, dy) < 7) return;
    if (!d.far) {
      d.far = true;
      this.sTo = null;
      this.map.dataset.drag = "";
    }
    const dt = Math.max(0.004, (e.timeStamp - d.t) / 1000);
    const mx = -dx / (this.w * this.z);
    // Fingers move the page up and down, so only a mouse or a pen moves the island that way.
    const my = e.pointerType === "touch" ? 0 : -dy / (this.h * this.z);
    this.x += mx;
    this.y += my;
    this.vx = this.vx * 0.4 + (mx / dt) * 0.6;
    this.vy = this.vy * 0.4 + (my / dt) * 0.6;
    [d.x, d.y, d.t] = [e.clientX, e.clientY, e.timeStamp];
    this.wake();
  };
  private up = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    if (e.timeStamp - d.t > 80 || this.calm) this.vx = this.vy = 0;
    delete this.map.dataset.drag;
    this.drag = null;
    this.dragged = d.far;
    this.wake();
  };
  private dragged = false;
  private click = (e: MouseEvent) => {
    if (this.dragged && e.detail) {
      e.stopPropagation();
      e.preventDefault();
    }
    this.dragged = false;
  };
  /** The wheel walks the camera along the spiral, but only after a press on the map, and it lets go at both ends. */
  private wheel = (e: WheelEvent) => {
    if (!this.awake || e.ctrlKey || this.walk) return;
    if (this.sTo === null) this.s = this.sTo = this.nearest();
    const to = clamp(this.sTo + clamp(e.deltaY, -120, 120) * 0.008, 1, SPOTS.length);
    if (to === this.sTo) return;
    e.preventDefault();
    this.goTo(to);
    this.onWheelSquare(Math.round(to));
  };

  private wake() {
    if (this.raf || !this.seen || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }
  private tick = (now: number) => {
    this.raf = 0;
    if (!this.seen || document.hidden) return;
    const dt = Math.min(0.034, (now - this.last) / 1000);
    this.last = now;
    if (this.step(dt)) this.raf = requestAnimationFrame(this.tick);
  };

  private step(dt: number): boolean {
    let busy = this.stepWalk(dt);
    for (const [n, q] of this.sinks) {
      q.v += (-420 * q.y - 15 * q.v) * dt;
      q.y += q.v * dt;
      if (Math.abs(q.y) + Math.abs(q.v) * 0.02 < 0.002) {
        q.y = 0;
        this.sinks.delete(n);
      } else busy = true;
      this.tiles[n - 1].style.transform = q.y ? `translateY(${(q.y * 100).toFixed(2)}%)` : "";
    }
    this.z += (this.zTo - this.z) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(this.z - this.zTo) > 0.0005) busy = true;
    else this.z = this.zTo;
    const [mx, my] = this.room();
    if (this.sTo !== null) {
      const pull = 26 * (this.sTo - this.s) - 9.6 * this.vs;
      this.vs = clamp(this.vs + pull * dt, -16, 16);
      this.s += this.vs * dt;
      const [px, py] = onPath(this.s);
      const k = 1 - Math.exp(-dt * 7);
      const tx = clamp(px, 0.5 - mx, 0.5 + mx);
      const ty = clamp(py, 0.5 - my, 0.5 + my);
      this.x += (tx - this.x) * k;
      this.y += (ty - this.y) * k;
      this.vx = this.vy = 0;
      if (
        Math.abs(this.sTo - this.s) + Math.abs(this.vs) > 0.004 ||
        Math.hypot(tx - this.x, ty - this.y) > 0.0003
      )
        busy = true;
    } else {
      if (!this.drag) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        const f = Math.exp(-dt * 3.4);
        this.vx *= f;
        this.vy *= f;
      }
      const soft = 1 - Math.exp(-dt * (this.drag ? 5 : 9));
      const ox = this.x - clamp(this.x, 0.5 - mx, 0.5 + mx);
      const oy = this.y - clamp(this.y, 0.5 - my, 0.5 + my);
      this.x -= ox * soft;
      this.y -= oy * soft;
      if (Math.hypot(this.vx, this.vy) > 0.002 || Math.hypot(ox, oy) > 0.0004) busy = true;
    }
    this.draw();
    return busy;
  }

  private stepWalk(dt: number) {
    const k = this.walk;
    if (!k) return false;
    const was = k.t;
    k.t += dt / HOP;
    if (k.t < 0) return true;
    const a = k.step ? k.route[k.step - 1] : k.from;
    const b = k.route[k.step];
    if (was <= 0) this.push(a, 2.2);
    const t = Math.min(1, k.t);
    const [ax, ay] = SPOTS[a - 1];
    const [bx, by] = SPOTS[b - 1];
    // A crouch, the flight, then the landing: the body keeps its volume.
    const air = clamp((t - 0.16) / 0.68, 0, 1);
    const e = air * air * (3 - 2 * air) * 0.4 + air * 0.6;
    const lift = 4 * air * (1 - air);
    const crouch =
      t < 0.16
        ? Math.sin((t / 0.16) * Math.PI)
        : t > 0.84
          ? Math.sin(((t - 0.84) / 0.16) * Math.PI) * 1.2
          : 0;
    const tall = 1 - crouch * 0.24 + (air > 0 && air < 1 ? 0.12 * Math.abs(1 - 2 * air) : 0);
    this.face(bx - ax, by - ay);
    this.place(ax + (bx - ax) * e, ay + (by - ay) * e, lift, tall);
    this.sTo = a + (b - a) * e;
    if (k.t >= 1) {
      this.push(b, 4.6);
      k.step++;
      k.t = 0.0001;
      if (k.step >= k.route.length) {
        this.walk = null;
        this.stand(b);
        k.done();
      }
    }
    return true;
  }
  private push(n: number, v: number) {
    const q = this.sinks.get(n) ?? { y: 0, v: 0 };
    q.v += v;
    this.sinks.set(n, q);
  }
  private face(dx: number, dy: number) {
    this.mole.dataset.side = dy > 0.004 ? "front" : "back";
    this.mole.dataset.turn = dx < 0 ? "left" : "right";
  }
  private place(x: number, y: number, lift: number, tall: number) {
    const m = this.mole.style;
    m.left = `${(x * 100).toFixed(3)}%`;
    m.top = `${(y * 100).toFixed(3)}%`;
    m.setProperty("--lift", lift.toFixed(3));
    m.setProperty("--tall", tall.toFixed(3));
  }
  private draw() {
    const { x, y, z, w, h } = this;
    this.world.style.transform = `translate3d(${(-x * w * z).toFixed(2)}px, ${(-y * h * z).toFixed(2)}px, 0) scale(${z.toFixed(4)})`;
    // Clouds hang above the land, so they slide a little further than it does.
    for (const c of this.clouds) {
      c.el.style.transform = `translate3d(${((c.x - x) * w * c.lift).toFixed(1)}px, ${((c.y - y) * h * c.lift).toFixed(1)}px, 0)`;
    }
  }
}
