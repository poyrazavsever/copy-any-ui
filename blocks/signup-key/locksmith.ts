import { needed } from "./strength";

/** The drawing's measures. The key's own zero is its shoulder, where the bow meets the blade. */
export const pins = [0, 1, 2, 3, 4, 5];
export const face = 470;
export const shear = 380;
export const axis = 450;
export const blade = { top: 418, bottom: 490, tip: 358 };
const home = 100;
const spacing = 52;
export const pinAt = (i: number) => face + 56 + i * spacing;
export const cutAt = (i: number) => 56 + i * spacing;
/** Fixed depth for every check. */
const deep = [22, 40, 12, 34, 18, 38];
/** Where a pin hangs while there is no key under it. */
const rest = 470;
export const driver = 46;
export const wheel = 21;

const chips = 16;
type Chip = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  spin: number;
  life: number;
};
type Tween = {
  from: number;
  to: number;
  ms: number;
  at: number;
  ease: (t: number) => number;
  done: () => void;
};
type Name = "key" | "turn" | "door" | "shake";

const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const f = (n: number) => String(Math.round(n * 100) / 100);

/** Height of the blade's upper edge at a distance from the shoulder. */
export function edge(depth: number[], u: number) {
  if (u > blade.tip) return rest;
  let y = blade.top;
  for (const i of pins) {
    const side = Math.max(0, Math.abs(u - cutAt(i)) - 6);
    y = Math.max(y, blade.top + depth[i] - side);
  }
  const tip = blade.tip - 34;
  if (u > tip) y = Math.max(y, blade.top + ((u - tip) / 34) * (rest - blade.top));
  return y;
}

export function bladePath(depth: number[]) {
  const top: string[] = [];
  for (let u = 0; u <= blade.tip; u += 2) top.push(`${u} ${f(edge(depth, u))}`);
  return `M0 ${blade.bottom}V${blade.top}L${top.join("L")}L${blade.tip - 14} ${blade.bottom}Z`;
}

/** Runs the cutter, the key, the pins and the cylinder, and draws only while something moves. */
export class Locksmith {
  private depth = pins.map(() => 0);
  private want = pins.map(() => false);
  /** Pins of the last two checks are filed to fit whatever key is made. */
  private pinned = pins.map((i) => (needed[i] ? deep[i] : 0));
  private cutter = { x: cutAt(0), y: 0, spin: 0 };
  private chips: Chip[] = [];
  private now: Record<Name, number> = { key: 0, turn: 0, door: 0, shake: 0 };
  private tweens: Partial<Record<Name, Tween>> = {};
  private frame = 0;
  private last = 0;
  private part: (name: string) => SVGElement[];

  constructor(
    private svg: SVGSVGElement,
    private still: boolean,
  ) {
    const found = new Map<string, SVGElement[]>();
    this.part = (name) => {
      let all = found.get(name);
      if (!all) {
        all = [...svg.querySelectorAll<SVGElement>(`[data-part="${name}"]`)];
        found.set(name, all);
      }
      return all;
    };
  }

  /** Tells the cutter which cuts the key should have. */
  cut(want: boolean[]) {
    this.want = want;
    if (this.still) this.finish();
    this.wake();
  }

  /** All cuts at once, for somebody who types and presses enter in one go. */
  finish() {
    this.depth = pins.map((i) => (this.want[i] ? deep[i] : 0));
    this.paint();
  }

  /** Tries the key. Resolves with the pins that do not line up. */
  async insert() {
    this.finish();
    this.pinned = pins.map((i) => (needed[i] ? deep[i] : this.depth[i]));
    await this.tween("key", 1, 1150, inOut);
    return pins.filter((i) => Math.abs(this.pinned[i] - this.depth[i]) > 0.5);
  }

  async refuse() {
    await this.tween("shake", 1, 420, (t) => t);
    this.now.shake = 0;
    await this.tween("key", 0, 700, inOut);
  }

  async open() {
    await this.tween("turn", 1, 720, inOut);
    await this.tween("door", 1, 900, inOut);
  }

  async shut() {
    this.want = pins.map(() => false);
    await this.tween("door", 0, 700, inOut);
    await this.tween("turn", 0, 500, inOut);
    await this.tween("key", 0, 800, inOut);
    this.wake();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tween(name: Name, to: number, ms: number, ease: (t: number) => number) {
    if (this.still) {
      this.now[name] = to;
      this.paint();
      return Promise.resolve();
    }
    return new Promise<void>((done) => {
      this.tweens[name]?.done();
      this.tweens[name] = { from: this.now[name], to, ms, at: 0, ease, done };
      this.wake();
    });
  }

  private wake() {
    if (this.frame || this.still) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    const dt = this.last ? Math.min(0.04, (time - this.last) / 1000) : 1 / 60;
    this.last = time;
    let busy = false;

    for (const [name, t] of Object.entries(this.tweens) as [Name, Tween][]) {
      busy = true;
      t.at += dt * 1000;
      const u = Math.min(1, t.at / t.ms);
      this.now[name] = t.from + (t.to - t.from) * t.ease(u);
      if (u === 1) {
        delete this.tweens[name];
        t.done();
      }
    }

    // A check that fails again gives the metal back at once: a fresh blank under the old cuts.
    for (const i of pins)
      if (!this.want[i] && this.depth[i] > 0) {
        this.depth[i] = Math.max(0, this.depth[i] - dt * 190);
        busy = true;
      }

    // The cutter does one cut after the other, the nearest first.
    const c = this.cutter;
    const todo = pins.filter((i) => this.want[i] && this.depth[i] < deep[i]);
    if (todo.length) {
      busy = true;
      const i = todo.reduce((a, b) =>
        Math.abs(cutAt(b) - c.x) < Math.abs(cutAt(a) - c.x) ? b : a,
      );
      const way = cutAt(i) - c.x;
      c.spin += dt * 900;
      if (Math.abs(way) > 0.5) {
        c.y += (0 - c.y) * (1 - Math.exp(-dt * 26));
        if (c.y < 5) c.x += Math.sign(way) * Math.min(Math.abs(way), dt * 760);
      } else {
        c.x = cutAt(i);
        // Down to the metal quickly, then slowly through it.
        const metal = 34;
        if (c.y < metal + this.depth[i]) c.y = Math.min(metal + this.depth[i], c.y + dt * 420);
        else {
          this.depth[i] = Math.min(deep[i], this.depth[i] + dt * 130);
          c.y = metal + this.depth[i];
          if (this.chips.length < chips) this.spark(c.x, blade.top + this.depth[i]);
        }
      }
    } else if (c.y > 0.2) {
      busy = true;
      c.y += (0 - c.y) * (1 - Math.exp(-dt * 14));
      c.spin += dt * 400 * (c.y / 40);
    } else c.y = 0;

    for (const p of this.chips) {
      p.life -= dt * 1.5;
      p.vy += dt * 900;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
    }
    this.chips = this.chips.filter((p) => p.life > 0);
    if (this.chips.length) busy = true;

    this.paint();
    this.frame = busy ? requestAnimationFrame(this.tick) : 0;
  };

  private spark(x: number, y: number) {
    this.chips.push({
      x: home + x + (Math.random() - 0.5) * 12,
      y,
      vx: (Math.random() - 0.65) * 260,
      vy: -120 - Math.random() * 190,
      turn: Math.random() * 360,
      spin: (Math.random() - 0.5) * 1400,
      life: 1,
    });
  }

  private paint() {
    const { key, turn, door, shake } = this.now;
    const wiggle = shake ? Math.sin(shake * Math.PI * 6) * 7 * (1 - shake) : 0;
    const x = home + (face - home) * key + wiggle * 0.4;
    // An open door takes the key along.
    const angle = (turn * Math.PI) / 2;
    const flat = Math.cos(angle);
    const set = (name: string, attr: string, value: string) => {
      for (const el of this.part(name)) el.setAttribute(attr, value);
    };

    set("blade", "d", bladePath(this.depth));
    // Seen from the side a key that turns gets thinner until only its edge is left.
    set(
      "key",
      "transform",
      `translate(${f(x + door * 620)} ${f(axis + wiggle * 0.3)}) scale(1 ${f(Math.max(0.13, flat))}) translate(0 ${-axis})`,
    );
    set("inside", "transform", `translate(0 ${axis}) scale(1 ${f(flat)}) translate(0 ${-axis})`);
    set("inside", "opacity", f(Math.max(0, flat * 1.4 - 0.4)));

    let fits = 0;
    this.part("pin").forEach((el, i) => {
      const long = blade.top + this.pinned[i] - shear;
      const tip = Math.min(rest, edge(this.depth, pinAt(i) - x));
      const top = tip - long;
      const free = turn > 0 ? shear : top;
      el.setAttribute("transform", `translate(${pinAt(i)} ${f(top)})`);
      el.firstElementChild?.setAttribute(
        "d",
        `M-10 0H10V${f(long - 9)}L3 ${f(long)}H-3L-10 ${f(long - 9)}Z`,
      );
      this.part("driver")[i].setAttribute(
        "transform",
        `translate(${pinAt(i)} ${f(free - driver)})`,
      );
      this.part("spring")[i].setAttribute(
        "transform",
        `translate(${pinAt(i)} 236) scale(1 ${f((free - driver - 236) / 100)})`,
      );
      const off = key > 0.995 && Math.abs(top - shear) > 0.5;
      el.toggleAttribute("data-off", off);
      if (key > 0.995 && !off) fits += 1;
    });
    this.svg.toggleAttribute("data-true", fits === pins.length);

    set("door", "transform", `translate(${f(door * 620)} 0)`);
    set("cutter", "transform", `translate(${f(home + this.cutter.x)} 0)`);
    set("cutter", "opacity", f(1 - Math.min(1, key * 5)));
    set("rail", "opacity", f(1 - Math.min(1, key * 5)));
    set("head", "transform", `translate(0 ${f(this.cutter.y)})`);
    set("teeth", "transform", `rotate(${f(this.cutter.spin % 360)})`);
    this.part("chip").forEach((el, i) => {
      const p = this.chips[i];
      el.setAttribute("opacity", p ? f(Math.min(1, p.life * 2)) : "0");
      if (p) el.setAttribute("transform", `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.turn)})`);
    });
  }
}
export const chipCount = chips;
export const keyHome = home;
export const restingPin = (i: number) => {
  const long = blade.top + (needed[i] ? deep[i] : 0) - shear;
  return { long, top: rest - long };
};
