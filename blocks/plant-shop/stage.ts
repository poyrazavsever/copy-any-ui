import { Greenhouse, type PotShape } from "./greenhouse";
import type { PlantId } from "./grow";

/* Keeps every plant on the page moving, with one greenhouse and one loop. */

export type Wish = {
  plant: PlantId;
  up: number;
  sun: number;
  pot: PotShape;
  glaze: string;
  wilt: number;
  reach: number;
  ill: [number, number, number, number];
  /** Units around the soil's middle that the canvas shows: left, right, down, up. */
  box: [number, number, number, number];
  /** Seconds before it starts to move. */
  wait: number;
};

/** A pressed plant lies in the middle of its sheet, lower than a potted one stands. */
const pressedAt = (up: number) => {
  const t = Math.min(1, up / 0.5);
  return 0.42 * (1 - t * t * (3 - 2 * t));
};

class View {
  private now: Wish;
  private lean: number;
  private sway = 0;
  private push = 0;
  private wait = 0;
  private dirty = true;
  seen = false;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private goal: Wish,
  ) {
    this.now = { ...goal, ill: [...goal.ill] };
    this.lean = goal.sun;
  }

  want(goal: Wish, calm: boolean) {
    if (goal.up !== this.goal.up) this.wait = goal.wait;
    if (goal.plant !== this.now.plant) {
      // Another plant starts on its sheet.
      this.now = { ...goal, up: 0, ill: [...goal.ill] };
      this.wait = 0.15;
    }
    this.goal = goal;
    this.now = { ...this.now, pot: goal.pot, glaze: goal.glaze, box: goal.box };
    if (calm) {
      this.now = { ...goal, ill: [...goal.ill] };
      this.lean = goal.sun;
    }
    this.dirty = true;
  }

  touch(speed: number) {
    this.push += Math.max(-9, Math.min(9, speed));
    this.dirty = true;
  }

  resized() {
    this.dirty = true;
  }

  /** Moves on by a moment and draws; false when nothing is left to do. */
  step(time: number, house: Greenhouse) {
    const { now, goal } = this;
    let busy = false;
    const near = (a: number, b: number, rate: number) => {
      const next = b + (a - b) * Math.exp(-time * rate);
      if (Math.abs(next - b) < 0.0015) return b;
      busy = true;
      return next;
    };
    if (this.wait > 0) {
      this.wait -= time;
      busy = true;
    } else if (now.up !== goal.up) {
      busy = true;
      const long = goal.up > now.up ? 2.1 : 1.2;
      const step = time / long;
      const before = now.up;
      now.up =
        goal.up > now.up ? Math.min(goal.up, now.up + step) : Math.max(goal.up, now.up - step);
      // Standing up ends with a small nod.
      if (now.up === 1 && before < 1) this.push += 2.2;
    }
    now.sun = near(now.sun, goal.sun, 7);
    this.lean = near(this.lean, goal.sun, 1.05);
    now.wilt = near(now.wilt, goal.wilt, 2.4);
    now.reach = near(now.reach, goal.reach, 2.2);
    goal.ill.forEach((v, i) => {
      now.ill[i] = near(now.ill[i], v, 2.6);
    });
    this.push += (-this.sway * 38 - this.push * 3.1) * time;
    this.sway += this.push * time;
    if (Math.abs(this.sway) > 0.004 || Math.abs(this.push) > 0.03) busy = true;
    else this.sway = this.push = 0;
    if (!busy && !this.dirty) return false;
    this.dirty = false;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (!width) return busy;
    const [l, r, , top] = now.box;
    const unit = width / (r - l);
    house.show(
      {
        ...now,
        lean: this.lean * now.up,
        sway: this.sway,
        width,
        height,
        unit,
        left: -l * unit,
        top: (top + pressedAt(now.up)) * unit,
        ratio: Math.min(2, devicePixelRatio || 1),
      },
      this.canvas,
    );
    this.canvas.dataset.live = "true";
    return busy;
  }
}

class Stage {
  private house: Greenhouse | null = null;
  private failed = false;
  private views = new Map<Element, View>();
  private raf = 0;
  private last = 0;
  private sight?: IntersectionObserver;
  private size?: ResizeObserver;

  add(canvas: HTMLCanvasElement, wish: Wish) {
    if (this.failed) return null;
    if (!this.house) {
      try {
        const css = getComputedStyle(canvas);
        const read = (name: string) => css.getPropertyValue(name).trim();
        this.house = new Greenhouse(read("--page-shade"), read("--page-strap"));
      } catch {
        this.failed = true;
        return null;
      }
      this.sight = new IntersectionObserver(
        (all) => {
          for (const e of all) {
            const view = this.views.get(e.target);
            if (view) view.seen = e.isIntersecting;
          }
          this.go();
        },
        { rootMargin: "120px" },
      );
      this.size = new ResizeObserver((all) => {
        for (const e of all) this.views.get(e.target)?.resized();
        this.go();
      });
      document.addEventListener("visibilitychange", this.go);
    }
    const view = new View(canvas, wish);
    this.views.set(canvas, view);
    this.sight?.observe(canvas);
    this.size?.observe(canvas);
    return view;
  }

  remove(canvas: HTMLCanvasElement) {
    this.views.delete(canvas);
    this.sight?.unobserve(canvas);
    this.size?.unobserve(canvas);
    if (this.views.size) return;
    // The last plant is gone: give the graphics memory back.
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    document.removeEventListener("visibilitychange", this.go);
    this.sight?.disconnect();
    this.size?.disconnect();
    this.house?.close();
    this.house = null;
  }

  go = () => {
    if (this.raf || !this.house || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    const house = this.house;
    if (!house || document.hidden) return;
    if (house.lost) {
      // Without a graphics chip the still pictures come back.
      for (const canvas of this.views.keys()) delete (canvas as HTMLElement).dataset.live;
      this.failed = true;
      return;
    }
    const time = Math.min(0.045, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    let busy = false;
    for (const view of this.views.values()) if (view.seen && view.step(time, house)) busy = true;
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };
}

export const stage = new Stage();
export type LiveView = View;
