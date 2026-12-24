import { GRID } from "./fur";

/**
 * How the coat lies, on a coarse grid over the animal. `laid` is where the last stroke left it,
 * `now` swings after it on a spring and is what the hair shader reads.
 */
export class Comb {
  now = new Float32Array(GRID.w * GRID.h * 2);
  private laid = new Float32Array(GRID.w * GRID.h * 2);
  private speed = new Float32Array(GRID.w * GRID.h * 2);

  private each(run: (i: number, x: number, y: number) => void) {
    for (let j = 0; j < GRID.h; j++)
      for (let i = 0; i < GRID.w; i++)
        run(
          (j * GRID.w + i) * 2,
          GRID.x + (GRID.sx * (i + 0.5)) / GRID.w,
          GRID.y + (GRID.sy * (j + 0.5)) / GRID.h,
        );
  }

  /** A hand moves from a to b; the hair under it follows the hand. */
  stroke(ax: number, ay: number, bx: number, by: number) {
    const dx = bx - ax;
    const dy = by - ay;
    const far = Math.hypot(dx, dy);
    if (far < 1e-4) return;
    this.each((i, x, y) => {
      const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (far * far)));
      const d = Math.hypot(x - ax - dx * k, y - ay - dy * k);
      const f = Math.exp(-(d * d) / 0.045) * Math.min(1, far * 4.5);
      this.laid[i] += ((dx / far) * 1.25 - this.laid[i]) * f;
      this.laid[i + 1] += ((dy / far) * 1.25 - this.laid[i + 1]) * f;
    });
  }

  /** A gust from one point outwards. */
  blow(ox: number, oy: number, force: number) {
    this.each((i, x, y) => {
      const d = Math.hypot(x - ox, y - oy) + 0.12;
      const f = force / (0.5 + d);
      this.speed[i] += ((x - ox) / d) * f;
      this.speed[i + 1] += ((y - oy) / d) * f + f * 0.25;
    });
  }

  tick(dt: number) {
    const back = Math.exp(-dt * 0.16);
    for (let i = 0; i < this.now.length; i++) {
      this.laid[i] *= back;
      this.speed[i] += ((this.laid[i] - this.now[i]) * 150 - this.speed[i] * 10) * dt;
      this.now[i] += this.speed[i] * dt;
    }
  }

  settle() {
    this.now.set(this.laid);
  }
}
