import type { Glaze } from "./glazes";
import { clockAt, degrees, HOURS, heatAt, TOP_AT } from "./kiln-curve";
import { type Look, longestRun, Pot, RIM } from "./pot";

/** Where the bowl waits over the bucket. */
const REST = 1.62;
const LOWEST = RIM / 2 - 0.9 * RIM;
/** Below this the rim would hit the bucket while the bowl turns over. */
const CLEAR = 1.2;

export type Phase = "fired" | "bare" | "under" | "raw" | "firing";
export type Report = {
  phase: Phase;
  /** Seconds in the glaze. */
  held: number;
  /** Share of the bowl that was under. */
  line: number;
  thick: number;
};

/** The bowl you see first, and the one in the still picture. */
export const opening: Look = {
  y: REST,
  flip: 0,
  line: 0.54,
  thick: 0.86,
  melt: 1,
  fired: 1,
  heat: 20,
  kiln: 0,
  wet: 0,
  ripple: 0,
  time: 0,
  drop: -1,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c ** 3 : 1 - (2 - 2 * c) ** 3 / 2;
};
const thickness = (seconds: number) => (seconds > 0 ? Math.min(1.12, 0.3 + seconds * 0.22) : 0);

/** Below this line the longest run reaches the foot. */
export const stuck = (line: number, thick: number) => 1 - line - longestRun(thick) < 0.07;

/** Moves one bowl through bucket and kiln. Paints only while something moves. */
export class Dip {
  private pot: Pot;
  private look = { ...opening };
  private phase: Phase = "fired";
  private speed = 0;
  private aim: number | null = null;
  private held = 0;
  private out = 9;
  private fall = -1;
  private drops = 0;
  private fire = 0;
  private script: { t: number } | null = null;
  private frame = 0;
  private last = 0;
  private awake = true;

  constructor(
    canvas: HTMLCanvasElement,
    private glaze: Glaze,
    private calm: boolean,
    private tell: (r: Report) => void,
    /** The kiln door: 0 is out of the way, 1 is shut. The hole in it: 0 is shut. */
    private door: (at: number, hole: number, heat: string, clock: string) => void,
    paint?: string,
  ) {
    this.pot = new Pot(canvas, paint);
    this.pot.draw(this.look, glaze);
  }

  private wake() {
    if (this.frame || !this.awake) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** Off screen or in a hidden tab everything waits. */
  rest(asleep: boolean) {
    this.awake = !asleep;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (this.awake) this.wake();
  }

  fit() {
    this.pot.fit();
    this.pot.draw(this.look, this.glaze);
  }

  setGlaze(glaze: Glaze) {
    if (glaze.id === this.glaze.id) return;
    this.glaze = glaze;
    if (this.phase === "firing") this.finish();
    // Another bucket: a finished bowl shows the new colour, a wet one is wiped clean.
    if (this.phase !== "fired") this.strip();
    this.report();
    this.wake();
  }

  private strip() {
    Object.assign(this.look, { line: 0, thick: 0, melt: 0, fired: 0, wet: 0, heat: 20 });
    this.held = 0;
    this.phase = "bare";
  }

  private report() {
    const { line, thick } = this.look;
    this.tell({ phase: this.phase, held: this.held, line, thick });
  }

  get height() {
    return this.look.y;
  }

  /** Takes hold of the bowl. A finished one is swapped for a bare one. */
  grab() {
    if (this.phase === "firing") return false;
    this.script = null;
    if (this.phase === "fired") {
      this.strip();
      this.report();
    }
    this.aim = this.look.y;
    this.wake();
    return true;
  }

  move(y: number) {
    if (this.aim === null) return;
    this.aim = clamp(y, LOWEST, REST + 0.12);
    this.wake();
  }

  release() {
    this.aim = null;
    this.script = null;
    this.wake();
  }

  /** The same dip without a hand: down, a good two seconds, up. */
  auto() {
    if (!this.grab()) return;
    if (this.calm) {
      this.held = 2.4;
      Object.assign(this.look, { line: 0.52, thick: thickness(2.4), y: REST, flip: 0 });
      this.aim = null;
      this.phase = "raw";
      this.report();
      this.pot.draw(this.look, this.glaze);
      return;
    }
    this.script = { t: 0 };
  }

  shut() {
    if (this.phase !== "raw") return;
    this.phase = "firing";
    this.fire = 0;
    this.aim = null;
    this.drops = 0;
    this.fall = -1;
    this.look.drop = -1;
    this.report();
    if (this.calm) this.finish();
    else this.wake();
  }

  /** Straight to the open door. */
  finish() {
    if (this.phase !== "firing") return;
    Object.assign(this.look, {
      kiln: 0,
      melt: 1,
      fired: 1,
      heat: 20,
      wet: 0,
      y: REST,
      flip: 0,
      drop: -1,
    });
    this.speed = 0;
    this.phase = "fired";
    this.door(0, 0, "", "");
    this.report();
    this.pot.draw(this.look, this.glaze);
  }

  private burn(dt: number) {
    const l = this.look;
    this.fire += dt;
    const t = this.fire;
    const [shut, top, lid, open] = [0.8, 3.7, 4.3, 4.65];
    const reach = clamp((t - shut) / (top - shut));
    const hour =
      t < lid ? TOP_AT * reach ** 0.85 : TOP_AT + (HOURS - TOP_AT) * ease((t - lid) / 0.5);
    const closed = t < open ? ease(t / shut) : 1 - ease((t - open) / 0.95);
    const hole = Math.min(ease((t - shut + 0.1) / 0.45), 1 - ease((t - lid) / 0.3));
    l.kiln = t > shut && t < open ? 1 : 0;
    if (l.kiln) Object.assign(l, { y: 0.9, flip: 0, drop: -1, ripple: 0 });
    else if (t >= open) l.y = REST;
    if (t < open) l.heat = t < shut ? 20 : heatAt(TOP_AT * reach ** 0.85);
    // Out of the kiln it still glows, then the colour comes.
    else l.heat = 20 + 1010 * (1 - clamp((t - open) / 2.3)) ** 1.25;
    l.melt = ease((l.heat > 1050 && t < open ? t - 2.6 : t >= open ? 9 : 0) / 1.5);
    l.fired = t >= open ? 1 : clamp((t - 2.4) / 0.8);
    l.wet = 0;
    this.door(closed, clamp(hole), degrees(t < lid ? l.heat : heatAt(hour)), clockAt(hour));
    if (t > open + 2.3) this.finish();
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = Math.min(0.04, (now - this.last) / 1000);
    this.last = now;
    const l = this.look;
    l.time += dt;

    if (this.phase === "firing") {
      // A bowl that is still on its way home gets there before the door.
      if (this.fire < 0.8) this.swing(dt);
      if (this.phase === "firing") this.burn(dt);
    } else this.swing(dt);

    if (this.frame === 0 && this.busy()) this.frame = requestAnimationFrame(this.tick);
    this.pot.draw(l, this.glaze);
  };

  private busy() {
    const l = this.look;
    if (!this.awake) return false;
    if (this.phase === "firing" || this.script || this.fall >= 0) return true;
    if (l.ripple > 0.01 || l.wet > 0 || Math.abs(this.speed) > 0.002) return true;
    const goal = this.aim ?? REST;
    if (Math.abs(l.y - goal) > 0.001) return true;
    if (this.phase === "under") return true;
    return l.flip !== (this.aim === null ? 0 : 1);
  }

  private swing(dt: number) {
    const l = this.look;
    if (this.script) {
      this.script.t += dt;
      const t = this.script.t;
      this.aim = t < 0.35 ? CLEAR + 0.2 : t < 2.75 ? RIM / 2 - 0.52 * RIM : REST;
      if (t > 3.15) this.release();
    }
    const wetBefore = l.y < RIM / 2;
    this.out += dt;

    // Rim down in the hand and as long as it drips, back on its foot after that.
    const down = this.aim !== null || l.y < CLEAR || this.out < 0.62;
    l.flip = clamp(l.flip + (down ? dt : -dt) / 0.42);

    const floor = l.flip > 0.98 ? LOWEST : CLEAR;
    const goal = Math.max(this.aim ?? REST, floor);
    // The liquid holds on to the bowl: slow under, quick in the air.
    const stiff = wetBefore ? 95 : this.aim === null ? 120 : 420;
    const damp = 2 * Math.sqrt(stiff) * (this.aim === null && !wetBefore ? 0.72 : 1);
    this.speed += ((goal - l.y) * stiff - this.speed * damp) * dt;
    l.y = Math.max(LOWEST - 0.02, l.y + this.speed * dt);
    if (Math.abs(goal - l.y) < 0.0008 && Math.abs(this.speed) < 0.01) {
      l.y = goal;
      this.speed = 0;
    }

    const under = clamp((RIM / 2 - l.y) / RIM, 0, 0.92);
    if (under > 0) {
      if (this.phase !== "under") this.phase = "under";
      this.held += dt;
      l.line = Math.max(l.line, under);
      l.thick = thickness(this.held);
      l.wet = 1;
      l.ripple = Math.max(l.ripple * Math.exp(-dt * 1.6), Math.min(1, Math.abs(this.speed) * 0.9));
      this.report();
    } else {
      l.ripple *= Math.exp(-dt * 1.3);
      if (l.ripple < 0.01) l.ripple = 0;
      if (this.phase === "under") {
        this.phase = "raw";
        this.out = 0;
        this.drops = 3;
        this.report();
      }
      if (l.wet > 0 && this.out > 0.5) l.wet = Math.max(0, l.wet - dt / 1.4);
    }

    // Three drops from the rim.
    if (this.drops > 0 && this.fall < 0 && this.out > 0.12 && l.y > 0.6) {
      this.fall = 0;
      this.drops--;
      l.drop = l.y - RIM / 2 - 0.04;
    }
    if (this.fall >= 0) {
      this.fall += dt;
      l.drop -= this.fall * dt * 9;
      if (l.drop <= 0.02) {
        l.drop = -1;
        this.fall = -1;
        l.ripple = Math.max(l.ripple, 0.35);
      }
    }
  }

  close() {
    cancelAnimationFrame(this.frame);
    this.awake = false;
    this.pot.close();
  }
}
