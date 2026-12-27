/*
 * One paper disc on a pin. It has weight, dry friction and a notch at every step, and the paper of
 * its neighbours rubs on it: `rub` is how far that friction pulls it out of its notch.
 */
export class Disc {
  angle: number;
  speed = 0;
  rub = 0;
  private rubSpeed = 0;
  private goal: number | null;
  private hand: number | null = null;

  constructor(
    readonly step: number,
    index: number,
    /** Heavier discs run on for longer. */
    private readonly weight: number,
  ) {
    this.angle = index * step;
    this.goal = this.angle;
  }

  get index() {
    return Math.round(this.angle / this.step);
  }
  /** Where it is heading, so quick key presses add up. */
  get aim() {
    return this.goal === null ? this.index : Math.round(this.goal / this.step);
  }
  get shown() {
    return this.angle + this.rub;
  }
  get still() {
    return (
      this.hand === null &&
      Math.abs(this.speed) < 0.4 &&
      Math.abs(this.rub) < 0.02 &&
      Math.abs(this.rubSpeed) < 0.4 &&
      this.goal !== null &&
      Math.abs(this.angle - this.goal) < 0.02
    );
  }

  grab() {
    this.hand = this.angle;
    this.goal = null;
  }
  /** The hand pulls evenly, the notches make the paper stick and jump. */
  pull(by: number) {
    if (this.hand === null) return;
    this.hand += by;
  }
  release() {
    this.hand = null;
  }
  turnTo(index: number) {
    this.hand = null;
    this.goal = index * this.step;
  }
  jump(index: number) {
    this.turnTo(index);
    this.angle = index * this.step;
    this.speed = 0;
    this.rub = 0;
    this.rubSpeed = 0;
  }

  move(dt: number, neighbours: Disc[]) {
    const before = this.angle;
    const notch = (2 * Math.PI) / this.step;
    if (this.hand !== null) {
      const felt = this.hand - (0.72 / notch) * Math.sin(this.hand * notch);
      this.angle += (felt - this.angle) * Math.min(1, dt * 45);
      this.speed += ((this.angle - before) / dt - this.speed) * Math.min(1, dt * 18);
    } else if (this.goal !== null) {
      this.speed += ((this.goal - this.angle) * 150 - this.speed * 17) * dt;
      this.angle += this.speed * dt;
      if (Math.abs(this.goal - this.angle) < 0.01 && Math.abs(this.speed) < 0.3) {
        this.angle = this.goal;
        this.speed = 0;
      }
    } else {
      // Too slow to climb out of the next notch: fall into the nearest one.
      const climb = this.step * 9;
      if (Math.abs(this.speed) < climb) {
        this.goal = Math.round((this.angle + this.speed * 0.04) / this.step) * this.step;
      } else {
        const bumps = Math.sin(this.angle * notch) * this.step * 60;
        this.speed -= (bumps + (this.speed * 1.5) / this.weight + Math.sign(this.speed) * 26) * dt;
        this.angle += this.speed * dt;
      }
    }

    let force = 0;
    for (const other of neighbours) {
      const slip = other.speed - this.speed;
      if (Math.abs(slip) > 1) force += Math.sign(slip) * Math.min(1, Math.abs(slip) / 60);
    }
    const held = this.hand === null ? 1 : 0;
    this.rubSpeed += (force * held * this.step * 105 - this.rub * 300 - this.rubSpeed * 17) * dt;
    this.rub += this.rubSpeed * dt;
    const most = this.step * 0.42;
    if (Math.abs(this.rub) > most) {
      this.rub = Math.sign(this.rub) * most;
      this.rubSpeed = 0;
    }
  }
}
