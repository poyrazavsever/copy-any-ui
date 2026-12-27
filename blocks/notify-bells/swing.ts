import type { Level } from "./house";

/*
 * One bell on its spring. The coiled spring carries an arm, the bell hangs from the arm and the
 * clapper hangs in the bell: a pendulum on a pendulum on a spring, solved together, so the slow
 * swing of the bell and the quick shiver of the spring keep handing energy to each other.
 */

const ARM = 0.95;
const BELL = 1.05;
const TURNING = 0.22;
const COIL = 0.12;
const STIFF = 88;
const GRAVITY = 46;
const CLAPPER = 0.62;
/** How far the clapper swings before it meets the bell. */
export const WALL = 0.3;

/** Heavier matters lose less: friction in the coil and in the air. */
const LOSS: Record<Level, number> = { 1: 2.6, 2: 1.15, 3: 0.5 };
const PULL: Record<Level, [number, number]> = { 1: [4.2, 1], 2: [3.8, 2], 3: [4, 3] };
const EVERY = 0.46;

export class Swing {
  arm = 0;
  bell = 0;
  clap = 0;
  /** The ribbon trails behind the clapper, and its tip behind that. */
  tail = 0;
  tip = 0;
  level: Level = 2;
  held = false;
  va = 0;
  private vb = 0;
  private vc = 0;
  private vt = 0;
  private vp = 0;
  private pulls = 0;
  private wait = 0;

  private readonly hit: (force: number) => void;

  constructor(hit: (force: number) => void) {
    this.hit = hit;
  }

  /** Somebody pulls the cord: a few tugs, one after the other. */
  ring(level: Level) {
    this.level = level;
    this.pulls = PULL[level][1];
    this.wait = 0;
  }
  nudge(force: number) {
    this.va += force;
  }
  /** Held by the hand at this angle. */
  hold(angle: number) {
    this.held = true;
    this.arm += (angle * 0.45 - this.arm) * 0.5;
    this.bell += (angle - this.bell) * 0.5;
    this.va = 0;
    this.vb = 0;
  }
  let() {
    this.held = false;
  }

  get energy() {
    return (
      Math.abs(this.arm) * 3 +
      Math.abs(this.bell) +
      (Math.abs(this.va) + Math.abs(this.vb)) * 0.14 +
      Math.abs(this.clap) * 0.4 +
      Math.abs(this.tail) * 0.3 +
      Math.abs(this.tip) * 0.2
    );
  }
  get still() {
    return !this.held && this.pulls === 0 && this.energy < 0.009;
  }
  rest() {
    this.arm = this.bell = this.clap = this.tail = this.tip = 0;
    this.va = this.vb = this.vc = this.vt = this.vp = 0;
  }

  move(dt: number) {
    if (this.pulls > 0) {
      this.wait -= dt;
      if (this.wait <= 0) {
        const [force] = PULL[this.level];
        // Tugs come with the swing, so each one adds to the last.
        this.va += force * (this.va < -0.5 ? -1 : 1);
        this.pulls--;
        this.wait = EVERY;
      }
    }
    const loss = LOSS[this.level];
    let fb = 0;
    if (!this.held) {
      const { arm, bell, va, vb } = this;
      const c = ARM * BELL * Math.cos(arm - bell);
      const d = ARM * BELL * Math.sin(arm - bell);
      const m11 = ARM * ARM + COIL;
      const m22 = BELL * BELL + TURNING;
      const f1 = -STIFF * arm - GRAVITY * ARM * Math.sin(arm) - d * vb * vb - loss * 1.3 * va;
      const f2 = -GRAVITY * BELL * Math.sin(bell) + d * va * va - loss * vb;
      const det = m11 * m22 - c * c;
      const aa = (f1 * m22 - f2 * c) / det;
      fb = (f2 * m11 - f1 * c) / det;
      this.va += aa * dt;
      this.vb += fb * dt;
      this.arm += this.va * dt;
      this.bell += this.vb * dt;
    }

    // The clapper falls behind the bell and knocks when it catches up.
    const swing =
      (-GRAVITY / CLAPPER) * Math.sin(this.clap) - fb * 0.55 - (this.vc - this.vb) * 0.9;
    this.vc += swing * dt;
    this.clap += this.vc * dt;
    const off = this.clap - this.bell;
    if (Math.abs(off) > WALL) {
      const side = Math.sign(off);
      const speed = (this.vc - this.vb) * side;
      this.clap = this.bell + side * WALL;
      if (speed > 0) {
        this.vc = this.vb - side * speed * 0.42;
        if (speed > 0.7) this.hit(Math.min(1, speed / 7));
      }
    }

    this.vt += ((this.clap * 0.25 - this.tail) * 70 - this.vc * 4.5 - this.vt * 5) * dt;
    this.tail += this.vt * dt;
    this.vp += ((this.tail - this.tip) * 60 - this.tip * 14 - this.vp * 4.5) * dt;
    this.tip += this.vp * dt;
  }
}
