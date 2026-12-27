/**
 * The sea as six layers, one behind the other. The front one also carries a row of springs, so that
 * a bottle, a cork or a hand can push it.
 */

/** Where each layer starts, as a share of the way from the horizon to the lower edge. */
export const DEPTHS = [0, 0.055, 0.14, 0.26, 0.42, 0.62];
export const FRONT = DEPTHS.length - 1;
const LONG = [90, 130, 190, 270, 380, 520];
const TALL = [1, 1.8, 3.2, 5.5, 8, 11];
const COLUMNS = 180;

export class Water {
  width = 0;
  top = 0;
  height = 0;
  /** Phones get smaller waves. */
  size = 1;
  time = 0;
  private lift = new Float32Array(COLUMNS + 1);
  private speed = new Float32Array(COLUMNS + 1);

  /** Height of a layer at x. Layers between two whole numbers lie in between. */
  at(layer: number, x: number) {
    const low = Math.floor(layer);
    const here = this.wave(low, x);
    if (low === layer) return here;
    const part = layer - low;
    return here * (1 - part) + this.wave(low + 1, x) * part;
  }

  private wave(layer: number, x: number) {
    const long = LONG[layer] * this.size;
    const tall = TALL[layer] * this.size;
    const t = this.time * (1.5 - layer * 0.12);
    const y =
      Math.sin((x / long) * 6.283 + t + layer * 1.7) * 0.6 +
      Math.sin((x / (long * 0.43)) * 6.283 - t * 0.8 + layer * 2.9) * 0.25 +
      Math.sin((x / (long * 2.3)) * 6.283 + t * 0.5) * 0.5;
    let push = 0;
    if (layer === FRONT) {
      const c = Math.max(0, Math.min(COLUMNS - 0.001, (x / this.width) * COLUMNS));
      const i = Math.floor(c);
      push = this.lift[i] * (1 - c + i) + this.lift[i + 1] * (c - i);
    }
    return this.top + DEPTHS[layer] * this.height + y * tall + push;
  }

  push(x: number, amount: number, reach: number) {
    const wide = this.width / COLUMNS;
    const from = Math.max(0, Math.floor((x - reach) / wide));
    const to = Math.min(COLUMNS, Math.ceil((x + reach) / wide));
    for (let i = from; i <= to; i++) {
      const d = (i * wide - x) / reach;
      if (Math.abs(d) < 1) this.speed[i] += amount * (0.5 + 0.5 * Math.cos(d * Math.PI));
    }
  }

  step(dt: number) {
    const { lift, speed } = this;
    // The speed of a ripple in pixels, turned into the stiffness between two columns.
    const wide = this.width / COLUMNS;
    const pull = Math.min(3000, (260 / wide) ** 2);
    for (let i = 0; i <= COLUMNS; i++) {
      const a = lift[Math.max(0, i - 1)];
      const b = lift[Math.min(COLUMNS, i + 1)];
      const c = speed[Math.max(0, i - 1)] + speed[Math.min(COLUMNS, i + 1)] - 2 * speed[i];
      speed[i] += ((a + b - 2 * lift[i]) * pull - lift[i] * 5 - speed[i] * 0.9 + c * 9) * dt;
    }
    for (let i = 0; i <= COLUMNS; i++)
      lift[i] = Math.max(-70, Math.min(70, lift[i] + speed[i] * dt));
  }

  /** Paints one layer with the light that lies on its slopes. */
  paint(
    ctx: CanvasRenderingContext2D,
    layer: number,
    colour: string,
    light: string,
    bottom: number,
  ) {
    const gap = layer < 2 ? 6 : 8;
    ctx.beginPath();
    ctx.moveTo(-10, bottom);
    for (let x = -10; x <= this.width + gap; x += gap) ctx.lineTo(x, this.wave(layer, x));
    ctx.lineTo(this.width + 20, bottom);
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
    // Thin crescents on every slope that faces the moon.
    const tall = TALL[layer] * this.size;
    ctx.beginPath();
    let open = false;
    const back: [number, number][] = [];
    const close = () => {
      for (let i = back.length - 1; i >= 0; i--) ctx.lineTo(back[i][0], back[i][1]);
      if (open) ctx.closePath();
      back.length = 0;
      open = false;
    };
    for (let x = -10; x <= this.width + gap; x += gap) {
      const y = this.wave(layer, x);
      const slope = (this.wave(layer, x + 4) - y) / 4;
      const thick = Math.min(tall * 0.75, Math.max(0, slope * LONG[layer] * this.size * 0.09));
      if (thick > 0.15) {
        if (open) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        open = true;
        back.push([x, y + thick]);
      } else close();
    }
    close();
    ctx.fillStyle = light;
    ctx.fill();
  }
}
