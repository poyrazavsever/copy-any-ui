/*
 * The pile. Every sheet is a body on springs: it knows where it belongs, it can be held by the pointer, and to
 * change places it first has to come out sideways, because paper does not pass through paper.
 */

type Spot = { x: number; y: number; r: number };
type Body = Spot & {
  el: HTMLElement;
  vx: number;
  vy: number;
  vr: number;
  to: Spot;
  held: boolean;
  /** Set while the sheet is on its way out; called once it is clear of the others. */
  clear?: () => void;
};

const X = [0, 7, -6, 9, -8, 5, -4];
const R = [-0.5, 0.9, -1.1, 0.7, -0.6, 1.2, -0.9];

/** Where the sheet at depth k lies. */
export const spot = (k: number, step: number): Spot => ({
  x: X[k % X.length],
  y: -k * step,
  r: R[k % R.length],
});

export const pose = (p: Spot) => `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const within = (v: number, m: number) => Math.max(-m, Math.min(m, v));

export class Pile {
  private bodies = new Map<string, Body>();
  private frame = 0;
  private last = 0;

  add(id: string, el: HTMLElement, at: Spot) {
    const old = this.bodies.get(id);
    if (old) old.el = el;
    else this.bodies.set(id, { ...at, el, vx: 0, vy: 0, vr: 0, to: at, held: false });
  }

  drop(id: string) {
    this.bodies.delete(id);
  }

  arrange(order: string[], step: number) {
    order.forEach((id, k) => {
      const b = this.bodies.get(id);
      if (b && !b.clear) b.to = spot(k, step);
    });
    this.wake();
  }

  /** A sheet that was not there before comes in from the side. */
  enter(id: string) {
    const b = this.bodies.get(id);
    if (!b || calm()) return;
    Object.assign(b, { x: b.el.offsetWidth * 1.15, y: b.to.y - 60, r: 9 });
    this.wake();
  }

  out(id: string, clear: () => void) {
    const b = this.bodies.get(id);
    if (!b || calm()) {
      clear();
      return;
    }
    if (b.clear) return;
    b.held = false;
    b.clear = clear;
    b.to = { x: b.el.offsetWidth * 1.22, y: b.to.y * 0.5 - 40, r: 8 };
    this.wake();
  }

  hold(id: string, dx: number, dy: number) {
    const b = this.bodies.get(id);
    if (!b || b.clear) return;
    b.held = true;
    // Friction from the sheets above and below: it follows, a little behind.
    b.to = { x: dx, y: b.to.y, r: within(dx * 0.022, 9) };
    b.el.style.setProperty("--pull", `${dy * 0.25}px`);
    this.wake();
  }

  release(id: string, back: Spot) {
    const b = this.bodies.get(id);
    if (!b) return;
    b.held = false;
    b.to = back;
    this.wake();
  }

  /** A press on the sheet: it gives, and comes back. */
  thud(id: string) {
    const b = this.bodies.get(id);
    if (!b || calm()) return;
    b.vy += 160;
    b.vr -= 14;
    this.wake();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private wake() {
    if (calm()) {
      for (const b of this.bodies.values()) {
        Object.assign(b, b.to);
        b.el.style.transform = pose(b);
      }
      return;
    }
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.step);
  }

  private step = (now: number) => {
    let left = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    while (left > 0) {
      const dt = Math.min(0.008, left);
      left -= dt;
      for (const b of this.bodies.values()) {
        const k = b.held ? 420 : b.clear ? 95 : 150;
        const c = b.held ? 34 : b.clear ? 13 : 21;
        b.vx += ((b.to.x - b.x) * k - b.vx * c) * dt;
        b.vy += ((b.to.y - b.y) * k - b.vy * c) * dt;
        b.vr += ((b.to.r - b.r) * k * 0.8 - b.vr * c * 0.72) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
      }
    }
    let moving = false;
    for (const b of [...this.bodies.values()]) {
      if (b.clear && b.x > b.el.offsetWidth * 1.02) {
        const { clear } = b;
        b.clear = undefined;
        clear();
      }
      const off = Math.abs(b.to.x - b.x) + Math.abs(b.to.y - b.y) + Math.abs(b.to.r - b.r);
      const quick = Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr);
      if (off + quick * 0.05 < 0.06 && !b.held) {
        Object.assign(b, b.to, { vx: 0, vy: 0, vr: 0 });
        b.el.style.transform = pose(b);
        b.el.style.setProperty("--sway", "0");
        continue;
      }
      moving = true;
      // The air catches the sheet: it leans away from where it is going.
      const ry = within(b.vx * 0.011, 20);
      const rx = within(-b.vy * 0.009, 12);
      b.el.style.transform = `perspective(1500px) ${pose(b)} rotateY(${ry}deg) rotateX(${rx}deg)`;
      b.el.style.setProperty("--sway", `${within(b.vx / 1900, 1)}`);
    }
    this.frame = moving ? requestAnimationFrame(this.step) : 0;
  };
}
