const COLUMNS = 80;

/** A row of springs that pull on each other: the surface of a liquid seen from the side. */
export class Water {
  /** How full the vessel is, 0 to 1, and where that is heading. */
  level = 0;
  goal = 0;
  private lift = new Float32Array(COLUMNS);
  private speed = new Float32Array(COLUMNS);

  /** Pushes the surface at `x` (0 to 1) by `force` pixels. */
  poke(x: number, force: number, wide = 5) {
    const mid = x * (COLUMNS - 1);
    for (let i = 0; i < COLUMNS; i++)
      this.speed[i] += force * Math.exp(-(((i - mid) / wide) ** 2)) * 6;
  }

  /** Moves on by `dt` seconds. Returns false once everything lies still. */
  step(dt: number, pace: number) {
    const { lift, speed } = this;
    const part = dt / 3;
    let stir = 0;
    for (let n = 0; n < 3; n++) {
      let mean = 0;
      for (let i = 0; i < COLUMNS; i++) {
        const left = lift[Math.max(0, i - 1)];
        const right = lift[Math.min(COLUMNS - 1, i + 1)];
        speed[i] += ((left + right - 2 * lift[i]) * 2600 - lift[i] * 14) * part;
        speed[i] *= Math.exp(-1.5 * part);
      }
      for (let i = 0; i < COLUMNS; i++) {
        lift[i] += speed[i] * part;
        mean += lift[i] / COLUMNS;
      }
      for (let i = 0; i < COLUMNS; i++) lift[i] -= mean;
    }
    for (let i = 0; i < COLUMNS; i++)
      stir = Math.max(stir, Math.abs(lift[i]), Math.abs(speed[i]) / 12);
    const off = this.goal - this.level;
    this.level += off * (1 - Math.exp(-pace * dt));
    if (stir < 0.12 && Math.abs(off) < 0.0004) {
      this.level = this.goal;
      lift.fill(0);
      speed.fill(0);
      return false;
    }
    return true;
  }

  rest() {
    this.level = this.goal;
    this.lift.fill(0);
    this.speed.fill(0);
  }

  /** Traces the body of liquid in a box of w by h. `swell` adds a slow travelling wave. */
  trace(c: CanvasRenderingContext2D, w: number, h: number, swell = 0, phase = 0) {
    const top = h * (1 - this.level);
    // A nearly empty or brim-full vessel has no room for waves.
    const room = Math.min(1, (this.level * h) / 40);
    const y = (i: number) =>
      top +
      (this.lift[i] +
        swell * (Math.sin(i * 0.13 + phase) + 0.5 * Math.sin(i * 0.31 - phase * 1.4))) *
        room;
    const x = (i: number) => (i / (COLUMNS - 1)) * w;
    c.beginPath();
    c.moveTo(0, h + 2);
    c.lineTo(0, y(0));
    for (let i = 1; i < COLUMNS; i++)
      c.quadraticCurveTo(x(i - 1), y(i - 1), (x(i - 1) + x(i)) / 2, (y(i - 1) + y(i)) / 2);
    c.lineTo(w, y(COLUMNS - 1));
    c.lineTo(w, h + 2);
    c.closePath();
  }
}

/** Fits a canvas to its box in real pixels and returns the pen, already scaled. */
export function fit(canvas: HTMLCanvasElement) {
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  const sharp = Math.min(2, devicePixelRatio || 1);
  const [pw, ph] = [Math.round(w * sharp), Math.round(h * sharp)];
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const c = canvas.getContext("2d");
  c?.setTransform(sharp, 0, 0, sharp, 0, 0);
  c?.clearRect(0, 0, w, h);
  return c && { c, w, h };
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
