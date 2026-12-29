import type { RGB } from "./juice";

/** The juice in the glass: up to five layers on springs, two standing waves, and one swirl. */

export const FLOOR = 396;
export const FILL = 336;
export const SLOTS = 9;
const SWIRL = 1.7;
const STEPS = 28;

type Layer = {
  id: number;
  colour: RGB;
  h: number;
  v: number;
  goal: number;
  at: number;
};

const curve = (y: (u: number) => number) => {
  let d = "";
  for (let i = 0; i <= STEPS; i++) {
    const u = (i / STEPS) * 2 - 1;
    d += `${i ? "L" : "M"}${(160 + u * 150).toFixed(1)} ${y(u).toFixed(1)}`;
  }
  return d;
};
const ripple = (u: number, i: number) => Math.sin(u * 3.4 + i * 1.9) * 2.6;
const close = (d: string) => `${d}L310 420L10 420Z`;

/** The still picture the server sends: layers one part high. */
export const stillLayer = (index: number) =>
  close(curve((u) => FLOOR - ((index + 1) * FILL) / 5 + ripple(u, index)));
export const stillTop = (count: number) =>
  curve((u) => FLOOR - (count * FILL) / 5 + ripple(u, count - 1));

export class Liquid {
  private layers: Layer[] = [];
  private mix: RGB = [255, 255, 255];
  private sway = 0;
  private swayV = 0;
  private hump = 0;
  private humpV = 0;
  private blend = 0;
  private blended = false;
  private swirl = SWIRL;
  private clock = 0;

  constructor(
    private paths: SVGPathElement[],
    private top: SVGPathElement,
  ) {}

  /** Takes over the wanted state. `wait` holds a new layer back until its fruit lands. */
  sync(
    parts: { id: number; colour: RGB; wait: number }[],
    mix: RGB,
    blended: boolean,
    jump: boolean,
  ) {
    const each = blended && parts.length ? 1 / parts.length : 0.2;
    const live = new Set(parts.map((p) => p.id));
    const next: Layer[] = [];
    const old = new Map(this.layers.map((l) => [l.id, l]));
    for (const p of parts) {
      const l = old.get(p.id) ?? {
        id: p.id,
        colour: p.colour,
        h: 0,
        v: 0,
        goal: 0,
        at: this.clock + p.wait,
      };
      l.goal = each;
      next.push(l);
    }
    for (const l of this.layers) {
      if (live.has(l.id)) continue;
      l.goal = 0;
      next.splice(Math.min(this.layers.indexOf(l), next.length), 0, l);
    }
    this.layers = next.slice(0, SLOTS);
    this.mix = mix;
    if (blended && !this.blended && !jump) this.swirl = 0;
    if (!blended) this.swirl = SWIRL;
    this.blended = blended;
    if (jump) {
      this.layers = this.layers.filter((l) => l.goal > 0);
      for (const l of this.layers) {
        l.h = l.goal;
        l.v = 0;
        l.at = 0;
      }
      this.blend = blended ? 1 : 0;
      this.sway = this.swayV = this.hump = this.humpV = 0;
      this.swirl = SWIRL;
    }
  }

  /** Something lands in the glass, or the glass gets a nudge. */
  kick(side: number, force = 1) {
    this.swayV += side * 210 * force;
    this.humpV += 260 * force;
  }

  /** Height of the surface, in drawing units. */
  get surface() {
    return FLOOR - FILL * this.layers.reduce((sum, l) => sum + Math.max(0, l.h), 0);
  }

  /** Moves on by `dt` seconds. Returns false once everything has come to rest. */
  step(dt: number) {
    this.clock += dt;
    let busy = false;
    for (const l of this.layers) {
      if (this.clock < l.at) {
        busy = true;
        continue;
      }
      l.v += ((l.goal - l.h) * 130 - l.v * 10.5) * dt;
      l.h += l.v * dt;
      if (Math.abs(l.goal - l.h) > 0.0006 || Math.abs(l.v) > 0.004) busy = true;
      else l.h = l.goal;
    }
    this.layers = this.layers.filter((l) => l.goal > 0 || l.h > 0.002);

    this.swayV += (-this.sway * 150 - this.swayV * 3.6) * dt;
    this.sway += this.swayV * dt;
    this.humpV += (-this.hump * 260 - this.humpV * 5) * dt;
    this.hump += this.humpV * dt;
    if (Math.abs(this.sway) + Math.abs(this.hump) > 0.15) busy = true;
    if (Math.abs(this.swayV) + Math.abs(this.humpV) > 1.5) busy = true;

    if (this.swirl < SWIRL) {
      this.swirl = Math.min(SWIRL, this.swirl + dt);
      const k = Math.min(1, Math.max(0, (this.swirl - 0.45) / 0.95));
      this.blend = Math.max(this.blend, k * k * (3 - 2 * k));
      if (this.swirl >= SWIRL) this.swayV += 90;
      busy = true;
    } else {
      const goal = this.blended ? 1 : 0;
      this.blend += (goal - this.blend) * Math.min(1, dt * 9);
      if (Math.abs(goal - this.blend) > 0.004) busy = true;
      else this.blend = goal;
    }
    if (!busy) this.sway = this.swayV = this.hump = this.humpV = 0;
    return busy;
  }

  draw() {
    const s = this.swirl / SWIRL;
    const amp = s < 1 ? Math.sin(Math.PI * s ** 0.8) : 0;
    const phase = 15 * s * s * (3 - 2 * s);
    const top = this.surface;
    // A layer that is still in the air has no height and is not drawn.
    const wet = this.layers.filter((l) => l.h > 0.001);
    const last = wet.length - 1;
    const surface = (u: number) =>
      top +
      Math.sin(u * 1.57) * this.sway +
      Math.cos(u * Math.PI) * this.hump +
      amp * (34 - 58 * u * u) +
      ripple(u, last) * Math.min(1, Math.max(0, (FLOOR - top) / 40));

    let sum = 0;
    wet.forEach((l, i) => {
      sum += Math.max(0, l.h);
      const base = FLOOR - FILL * sum;
      const d =
        i === last
          ? curve(surface)
          : curve((u) =>
              Math.max(
                surface(u),
                base +
                  ripple(u, i) +
                  Math.sin(u * 1.57) * this.sway * 0.5 +
                  amp * 88 * Math.sin(u * 2.7 + phase + i * 1.5),
              ),
            );
      // The topmost layer is painted first, lower ones over it.
      const path = this.paths[last - i];
      path.setAttribute("d", close(d));
      const c = l.colour.map((v, k) => Math.round(v + (this.mix[k] - v) * this.blend));
      path.setAttribute("fill", `rgb(${c.join(" ")})`);
    });
    for (let i = wet.length; i < SLOTS; i++) this.paths[i].setAttribute("d", "");
    this.top.setAttribute("d", FLOOR - top > 2 ? curve(surface) : "");
  }
}
