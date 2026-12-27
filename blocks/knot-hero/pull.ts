import { type Knot, unitFor } from "./knots";
import { type Colors, Rope } from "./rope";

const RETIE = 1.15;
/** The rope follows the hand a little faster than one to one, so one pull is enough. */
const gain = (width: number) => (width < 700 ? 1.95 : 1.35);

const glide = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Holds the state of the rope: how tight, who pulls, what still swings. Sleeps when all is still. */
export class Pull {
  private rope: Rope;
  private tight = 0;
  private speed = 0;
  private goal = 0;
  private stiff = 300;
  private hand: { side: -1 | 1; from: number } | null = null;
  private over = 0;
  private x = 0;
  private dx = 0;
  private swing = 0;
  private dswing = 0;
  private bitten = false;
  private belt: { old: Knot; tight: number; t: number } | null = null;
  private frame = 0;
  private last = 0;
  private awake = true;

  constructor(
    canvas: HTMLCanvasElement,
    private stage: HTMLElement,
    private knot: Knot,
    colors: Colors,
    private calm: boolean,
    private tell: (tight: number, holds: boolean) => void,
  ) {
    this.rope = new Rope(canvas, colors);
    this.paint();
  }

  private unit(k: Knot) {
    return unitFor(k, this.stage.clientWidth, this.stage.clientHeight);
  }

  private paint() {
    const { belt, knot } = this;
    const unit = this.unit(knot);
    const me = { knot, tight: this.tight, x: this.x, swing: this.swing };
    if (!belt) {
      this.rope.draw([me], unit);
      return;
    }
    const e = glide(belt.t);
    const before = this.unit(belt.old);
    const zoom = before + (unit - before) * e;
    // Far enough apart that the end of one rope and the start of the next never meet.
    const gap = this.stage.clientWidth / zoom + 8;
    this.rope.draw(
      [
        { knot: belt.old, tight: belt.tight, x: gap * e, swing: 0 },
        { ...me, x: gap * (e - 1) },
      ],
      zoom,
    );
  }

  fit() {
    this.rope.fit();
    this.paint();
  }

  rest(asleep: boolean) {
    this.awake = !asleep;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (this.awake) this.wake();
  }

  private wake() {
    if (this.frame || !this.awake) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  get level() {
    return this.goal;
  }

  grab(side: -1 | 1) {
    if (this.belt) return false;
    this.hand = { side, from: this.goal };
    this.stiff = 300;
    return true;
  }

  /** How far the hand moved since it took hold, in pixels, outwards is positive. */
  drag(px: number) {
    if (!this.hand) return;
    const wish =
      this.hand.from +
      (px * gain(this.stage.clientWidth)) / this.unit(this.knot) / this.knot.tie.travel;
    this.goal = Math.min(1.02, Math.max(0, wish));
    this.over = Math.max(0, wish - 1);
    this.wake();
  }

  release() {
    this.hand = null;
    this.over = 0;
    this.goal = Math.min(1, this.goal);
    this.wake();
  }

  /** Pulls or loosens without a hand. */
  to(goal: number, stiff = 60) {
    if (this.belt) return;
    this.goal = Math.min(1.02, Math.max(0, goal));
    this.stiff = stiff;
    if (this.calm) {
      this.tight = Math.min(1, this.goal);
      this.bitten = this.tight === 1;
      this.tell(this.tight, this.bitten);
      this.paint();
    } else this.wake();
  }

  /** The old knot runs off to the right and the next one comes in from the left. */
  retie(knot: Knot) {
    if (knot.id === this.knot.id) return;
    if (!this.calm) this.belt = { old: this.knot, tight: this.tight, t: 0 };
    this.knot = knot;
    Object.assign(this, { tight: 0, goal: 0, speed: 0, x: 0, dx: 0, swing: 0, dswing: 0, over: 0 });
    this.hand = null;
    this.bitten = false;
    this.tell(0, false);
    if (this.calm) this.paint();
    else this.wake();
  }

  private tick = (now: number) => {
    this.frame = 0;
    const whole = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.belt) {
      this.belt.t += whole / RETIE;
      if (this.belt.t >= 1) this.belt = null;
    } else for (let i = 0; i < 4; i++) this.step(whole / 4);
    this.paint();
    if (this.moving()) this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    const before = this.tight;
    this.speed +=
      ((this.goal - this.tight) * this.stiff - this.speed * 2 * Math.sqrt(this.stiff)) * dt;
    this.tight += this.speed * dt;
    if (this.tight >= 1) {
      if (!this.bitten) {
        this.bitten = true;
        // The jolt: the free rope whips and the knot jerks towards the hand.
        const hit = Math.min(1, 0.45 + Math.abs(this.speed) * 0.3);
        this.dswing += 21 * hit;
        this.dx += (this.hand?.side ?? 1) * 11 * hit;
      }
      this.tight = 1;
      this.speed = 0;
    } else if (this.tight < 0) {
      this.tight = 0;
      this.speed = 0;
    }
    if (this.bitten && this.tight < 0.93) this.bitten = false;
    if (before !== this.tight) this.tell(this.tight, this.bitten);

    // A tight knot gives a little and pulls back.
    const lean = this.hand ? this.hand.side * (1.1 * (1 - Math.exp(-this.over * 3))) : 0;
    this.dx += ((lean - this.x) * 520 - this.dx * 26) * dt;
    this.x += this.dx * dt;
    this.dswing += (-this.swing * 2600 - this.dswing * 11) * dt;
    this.swing += this.dswing * dt;
  }

  private moving() {
    if (!this.awake) return false;
    if (this.belt) return true;
    return (
      Math.abs(Math.min(1, this.goal) - this.tight) > 0.0005 ||
      Math.abs(this.speed) > 0.002 ||
      Math.abs(this.dx) > 0.01 ||
      Math.abs(this.swing) > 0.002 ||
      Math.abs(this.dswing) > 0.05
    );
  }

  close() {
    this.awake = false;
    cancelAnimationFrame(this.frame);
    this.rope.close();
  }
}
