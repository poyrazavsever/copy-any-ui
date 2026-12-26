/*
 * One angle moves the whole card: 0 is shut, 90 is open. The back page turns around the fold and
 * every sheet, glued to the lawn below and held by a strip behind, has to stay parallel to it. That
 * is all the mechanics there is, so the drawing only needs the angle, its sine and its cosine.
 */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const fixed = (n: number) => String(Math.round(n * 1e4) / 1e4);

export function pose(angle: number, swing = 0): Record<string, string> {
  const a = (angle * Math.PI) / 180;
  const [sin, cos] = [Math.sin(a), Math.cos(a)];
  const t = clamp(angle / 90, 0, 1);
  const look = t * t * (3 - 2 * t);
  // The lamp hangs above and in front of the card.
  const inside = 0.5 + 0.5 * clamp((0.6 * sin - 0.75 * cos + 0.75) / 1.35, 0, 1);
  return {
    "--angle": `${fixed(angle)}deg`,
    "--camera": `${fixed(mix(-57, -17, look))}deg`,
    "--hinge": fixed(mix(150, 602, look)),
    "--inside": fixed(inside),
    "--outside": fixed(0.62 + 0.4 * clamp(0.75 * cos - 0.6 * sin + 0.25, 0, 1)),
    "--floor": fixed(mix(0.45, 1, clamp(sin * 1.1, 0, 1))),
    "--lift": fixed(cos),
    "--lean": fixed(-sin * 0.34),
    "--long": fixed(-(cos - sin * 0.42)),
    "--swing": `${fixed(swing)}deg`,
  };
}

export class Fold {
  private angle: number;
  private speed = 0;
  private goal: number;
  private held = false;
  private swing = 0;
  private swingSpeed = 0;
  private frame = 0;
  private last = 0;

  constructor(
    private view: HTMLElement,
    private still: boolean,
    private tell: (open: number) => void,
    start: number,
  ) {
    this.angle = start;
    this.goal = start;
    this.show();
  }
  close() {
    cancelAnimationFrame(this.frame);
  }
  get at() {
    return this.angle;
  }

  private show() {
    for (const [name, value] of Object.entries(pose(this.angle, this.swing)))
      this.view.style.setProperty(name, value);
  }
  private wake() {
    if (this.frame) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }
  to(angle: number) {
    this.goal = clamp(angle, 0, 90);
    this.tell(this.goal);
    if (!this.still) return this.wake();
    this.angle = this.goal;
    this.show();
  }
  grab() {
    this.held = true;
    this.goal = this.angle;
  }
  drag(by: number) {
    // Paper gives a little past flat, but not much.
    const next = this.goal + by * (this.goal > 90 ? 0.25 : 1);
    this.goal = clamp(next, 0, 97);
    if (this.still) {
      this.angle = Math.min(90, this.goal);
      this.show();
    } else this.wake();
  }
  /** Falls shut or open, whichever way it was going. */
  release(speed: number) {
    this.held = false;
    const end = this.angle + speed * 0.25;
    this.to(end > (speed > 40 ? 20 : speed < -40 ? 70 : 45) ? 90 : 0);
  }
  /** A breath of wind for the lanterns. */
  breeze(force: number) {
    if (this.still) return;
    this.swingSpeed += force;
    this.wake();
  }

  private tick = (time: number) => {
    this.frame = 0;
    const dt = this.last ? Math.min(0.034, (time - this.last) / 1000) : 0.016;
    this.last = time;
    const before = this.speed;
    const [pull, drag] = this.held ? [420, 38] : [46, 9.4];
    for (let i = 0; i < 4; i++) {
      this.speed += ((this.goal - this.angle) * pull - this.speed * drag) * (dt / 4);
      this.angle += this.speed * (dt / 4);
    }
    if (this.angle < 0) {
      this.angle = 0;
      this.speed *= -0.16;
    }
    // The lanterns feel every change of pace.
    this.swingSpeed += clamp(this.speed - before, -40, 40) * -0.55;
    this.swingSpeed += (-this.swing * 38 - this.swingSpeed * 1.5) * dt;
    this.swing = clamp(this.swing + this.swingSpeed * dt, -38, 38);
    this.show();
    const rest =
      Math.abs(this.goal - this.angle) + Math.abs(this.speed) < 0.05 &&
      Math.abs(this.swing) + Math.abs(this.swingSpeed) < 0.12;
    if (rest) {
      this.angle = this.goal;
      this.speed = this.swing = this.swingSpeed = 0;
      this.show();
    }
    if (!rest || this.held) this.frame = requestAnimationFrame(this.tick);
  };
}
