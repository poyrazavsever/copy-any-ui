/* The cards in the drawer: every one is hinged at its foot. The ones already seen have fallen
   forward, the rest lean back and wait. Nothing runs once the last card lies still. */

const UP = 6;
const GAP = 42;
const PAST = 7;

type Leaf = {
  el: HTMLElement;
  shade: HTMLElement;
  angle: number;
  speed: number;
  lift: number;
  lifts: number;
};

export class Riffle {
  private leaves: Leaf[] = [];
  private pos = 0;
  private goal = 0;
  private free = false;
  private raf = 0;
  private last = 0;
  private waiting: (() => void)[] = [];
  private seen = true;
  private sight: IntersectionObserver;

  constructor(
    private stage: HTMLElement,
    private calm: () => boolean,
  ) {
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      if (this.seen) this.run();
      else this.settle();
    });
    this.sight.observe(stage);
    document.addEventListener("visibilitychange", this.hidden);
  }

  close() {
    cancelAnimationFrame(this.raf);
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.hidden);
    for (const done of this.waiting.splice(0)) done();
  }

  private hidden = () => {
    if (document.hidden) this.settle();
  };

  /** Takes the cards that are in the drawer now. */
  fill(at: number) {
    const cards = [...this.stage.querySelectorAll<HTMLElement>("[data-card]")];
    this.leaves = cards.map((el) => ({
      el,
      shade: el.querySelector("[data-shade]") as HTMLElement,
      angle: UP,
      speed: 0,
      lift: 0,
      lifts: 0,
    }));
    this.pos = this.goal = at;
    this.settle();
  }

  card(i: number) {
    return this.leaves[i]?.el;
  }

  get at() {
    return Math.round(this.pos);
  }

  lift(by: (i: number) => number) {
    this.leaves.forEach((leaf, i) => {
      leaf.lifts = by(i);
    });
    this.run();
  }

  go(to: number) {
    this.free = false;
    this.goal = Math.max(0, Math.min(this.leaves.length - 1, to));
    this.run();
  }

  /** Follows a finger, between two cards if need be. */
  drag(by: number) {
    this.free = true;
    this.pos = Math.max(-0.3, Math.min(this.leaves.length - 0.7, this.pos + by));
    this.goal = this.pos;
    this.run();
  }

  /** Resolves when the drawer is quiet. */
  quiet() {
    if (!this.raf) return Promise.resolve();
    return new Promise<void>((done) => {
      this.waiting.push(done);
    });
  }

  private rest(i: number) {
    const past = this.pos - i;
    return past > 0.5 ? -88 + Math.min(6, past) * 1.6 : UP;
  }

  /** Everything at its place at once. */
  private settle() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.pos = this.goal;
    this.leaves.forEach((leaf, i) => {
      leaf.angle = this.rest(i);
      leaf.speed = 0;
      leaf.lift = leaf.lifts;
      this.place(leaf, i);
    });
    for (const done of this.waiting.splice(0)) done();
  }

  private place(leaf: Leaf, i: number) {
    const past = this.pos - i;
    const z = past > 0 ? past * PAST : past * GAP;
    const { style } = leaf.el;
    style.transform = `translate3d(0,${-leaf.lift}px,${z}px) rotateX(${leaf.angle}deg)`;
    const far = past < 0 ? Math.min(1, Math.max(0, 11 + past)) : past > 6.5 ? 0 : 1;
    style.opacity = String(far);
    style.visibility = far === 0 ? "hidden" : "visible";
    leaf.shade.style.opacity = String(
      past < 0
        ? Math.min(0.62, -past * 0.055)
        : Math.min(0.3, Math.max(0, UP - leaf.angle) * (0.0012 + past * 0.0005)),
    );
  }

  private run() {
    if (this.calm() || !this.seen || document.hidden) {
      this.settle();
      return;
    }
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    const time = Math.min(0.032, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    let busy = false;
    if (!this.free && this.pos !== this.goal) {
      // A thumb lets go of so many cards in a second, and slows down before the right one.
      const way = this.goal - this.pos;
      const step = Math.min(36, 5 + Math.abs(way) * 7) * time;
      this.pos = Math.abs(way) <= step ? this.goal : this.pos + Math.sign(way) * step;
      busy = true;
    }
    this.leaves.forEach((leaf, i) => {
      const rest = this.rest(i);
      if (rest < 0) {
        // A push from the thumb, then it falls, faster the lower it gets.
        if (leaf.angle > 0) leaf.speed = Math.min(leaf.speed, -190);
        leaf.speed -=
          (420 + 3400 * Math.sin((Math.max(0, UP - leaf.angle) * Math.PI) / 180)) * time;
        leaf.angle += leaf.speed * time;
        if (leaf.angle <= rest) {
          leaf.angle = rest;
          leaf.speed = leaf.speed < -120 ? leaf.speed * -0.16 : 0;
        }
        if (leaf.angle !== rest) busy = true;
      } else {
        leaf.speed += ((rest - leaf.angle) * 210 - leaf.speed * 19) * time;
        leaf.angle += leaf.speed * time;
        if (Math.abs(leaf.angle - rest) < 0.05 && Math.abs(leaf.speed) < 1) {
          leaf.angle = rest;
          leaf.speed = 0;
        } else busy = true;
      }
      const up = leaf.lifts - leaf.lift;
      if (Math.abs(up) < 0.2) leaf.lift = leaf.lifts;
      else {
        leaf.lift += up * (1 - Math.exp(-time * 13));
        busy = true;
      }
      this.place(leaf, i);
    });
    if (busy) this.raf = requestAnimationFrame(this.frame);
    else for (const done of this.waiting.splice(0)) done();
  };
}
