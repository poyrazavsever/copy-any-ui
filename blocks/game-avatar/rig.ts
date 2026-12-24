import { frames, type Slot } from "./gear";

/*
 * The puppeteer. One loop on requestAnimationFrame moves the hero, the thing in flight, the companion and the light.
 * Everything runs on springs, so a new choice can interrupt an old one at any moment.
 */

class Spring {
  x: number;
  to: number;
  v = 0;
  constructor(
    rest: number,
    readonly k: number,
    readonly c: number,
  ) {
    this.x = rest;
    this.to = rest;
  }
  step(dt: number) {
    this.v += ((this.to - this.x) * this.k - this.v * this.c) * dt;
    this.x += this.v * dt;
  }
}

type Mood = "calm" | "laugh" | "wow";
type Flight = {
  slot: Slot;
  el: HTMLElement;
  x: number;
  y: number;
  scale: number;
  t: number;
  land: () => void;
};

/** Where each kind of gear sits on the hero, in hero units. */
export const anchors: Record<Slot, [number, number]> = {
  hat: [340, 205],
  coat: [0, 0],
  lamp: [632, 206],
  boots: [340, 680],
  friend: [72, 236],
};

const flightTime = 0.5;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Rig {
  private parts = new Map<string, SVGElement>();
  private lit: { el: HTMLElement | SVGElement; at: number }[] = [];
  private frame = 0;
  private last = 0;
  private time = 0;
  private box = { x: 0, y: 0, k: 1, w: 0, h: 0 };

  private squash = new Spring(1, 260, 13);
  private lean = new Spring(0, 90, 10);
  private lookX = new Spring(0, 90, 15);
  private lookY = new Spring(0, 90, 15);
  private tilt = new Spring(0, 80, 9);
  private earL = new Spring(0, 240, 11);
  private earR = new Spring(0, 240, 11);
  private tail = new Spring(0, 40, 5);
  private arm = new Spring(0, 110, 11);
  private hat = new Spring(0, 330, 14);
  private coat = new Spring(1, 300, 12);
  private boots = new Spring(1, 300, 12);
  private lamp = new Spring(0, 26, 1.5);
  private flare = new Spring(0, 40, 9);
  private friendX = new Spring(0, 42, 9);
  private friendY = new Spring(0, 42, 9);

  private hop = 0;
  private hopV = 0;
  private gone: { slot: Slot; t: number } | null = null;
  private flight: Flight | null = null;
  private queue: { at: number; run: () => void }[] = [];
  private pointer: { x: number; y: number; at: number; busy: boolean } | null = null;
  private focus: { x: number; y: number; until: number } | null = null;
  private blinkAt = 1.6;
  private twitchAt = 3;
  private turn = 24;

  constructor(
    private stage: HTMLElement,
    private svg: SVGSVGElement,
    private friend: HTMLElement,
    private beams: HTMLElement,
    private wash: HTMLElement,
    private still: boolean,
  ) {
    for (const el of svg.querySelectorAll<SVGElement>("[data-rig]"))
      this.parts.set(el.dataset.rig ?? "", el);
    const angles: Record<string, number> = { left: 180, right: 0, nearLeft: 168, nearRight: 12 };
    for (const el of stage.querySelectorAll<SVGElement>("[data-lit]"))
      this.lit.push({ el, at: angles[el.dataset.lit ?? "left"] });
    this.measure();
    const home = this.toStage(...anchors.friend);
    this.friendX.x = this.friendX.to = home[0];
    this.friendY.x = this.friendY.to = home[1];
    this.draw();
  }

  measure() {
    const a = this.stage.getBoundingClientRect();
    const b = this.svg.getBoundingClientRect();
    const k = b.width / 740;
    this.box = { x: b.left - a.left + 30 * k, y: b.top - a.top, k, w: a.width, h: a.height };
    if (this.still) {
      [this.friendX.x, this.friendY.x] = this.toStage(...anchors.friend);
      this.draw();
    }
  }

  private toStage(x: number, y: number): [number, number] {
    return [this.box.x + x * this.box.k, this.box.y + y * this.box.k];
  }

  start() {
    if (this.frame || this.still) return;
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.034, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      this.step(dt / 2);
      this.step(dt / 2);
      this.act(dt);
      this.draw();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  destroy() {
    this.stop();
    this.flight?.el.remove();
  }

  /** The pointer, in stage pixels. While it is busy with a control, the companion keeps out of the way. */
  point(x: number, y: number, busy: boolean) {
    this.pointer = { x, y, at: this.time, busy };
  }

  leave() {
    this.pointer = null;
  }

  private later(wait: number, run: () => void) {
    this.queue.push({ at: this.time + wait, run });
  }

  private mood(m: Mood) {
    for (const k of ["calm", "laugh", "wow"])
      this.parts.get(k)?.setAttribute("opacity", k === m ? "1" : "0");
    this.parts.get("eyes")?.setAttribute("opacity", m === "laugh" ? "0" : "1");
    this.parts.get("shut")?.setAttribute("opacity", m === "laugh" ? "1" : "0");
    this.wide = m === "wow" ? 1.1 : 1;
  }
  private wide = 1;

  /** Sends a thing from its slot to the hero. `land` runs when it arrives. */
  wear(slot: Slot, icon: SVGElement, land: () => void) {
    if (this.still || !this.frame) {
      land();
      return;
    }
    const old = this.flight;
    this.flight = null;
    if (old) {
      old.el.remove();
      if (old.slot !== slot) this.arrive(old);
    }
    this.queue = [];
    this.mood("wow");
    const from = icon.getBoundingClientRect();
    const stage = this.stage.getBoundingClientRect();
    const [, , fw, fh] = frames[slot];
    const w = fw * this.box.k;
    const h = fh * this.box.k;
    const el = document.createElement("div");
    el.append(icon.cloneNode(true));
    el.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;pointer-events:none;z-index:6;will-change:transform`;
    const svg = el.firstElementChild as SVGElement;
    svg.removeAttribute("class");
    svg.style.cssText = "display:block;width:100%;height:100%;overflow:visible";
    this.stage.append(el);
    this.flight = {
      slot,
      el,
      x: from.left - stage.left + from.width / 2,
      y: from.top - stage.top + from.height / 2,
      scale: Math.min(from.width / w, from.height / h),
      t: 0,
      land,
    };
    this.place(this.flight);
    // Get ready: crouch, open the arm, and let the old hat or lamp pop off.
    this.squash.v -= 1.5;
    this.arm.to = 26;
    if (slot === "hat" || slot === "lamp" || slot === "friend")
      this.gone = { slot, t: this.gone?.slot === slot ? this.gone.t : 0 };
    else this.gone = null;
    if (slot === "boots") this.later(0.2, () => this.jump(760));
  }

  private jump(v: number) {
    if (this.hop > 2) return;
    this.hopV = v;
    this.squash.v += 2.4;
  }

  private place(f: Flight) {
    const [x, y, w, h] = frames[f.slot];
    const [ax, ay] = anchors[f.slot];
    const end = this.toStage(ax + x + w / 2, ay + y + h / 2);
    const e = ease(f.t);
    const px = f.x + (end[0] - f.x) * e;
    const drop = f.slot === "hat" ? 150 : 90;
    const py =
      f.y +
      (end[1] - this.hop * this.box.k - f.y) * e -
      Math.sin(Math.PI * Math.min(1, e * 1.02)) * drop * this.box.k;
    const s = f.scale + (1 - f.scale) * Math.min(1, e * 1.15);
    const spin = Math.sin(Math.PI * e) * (f.slot === "coat" ? 8 : -16);
    const bw = w * this.box.k;
    const bh = h * this.box.k;
    f.el.style.transform = `translate(${px - bw / 2}px,${py - bh / 2}px) rotate(${spin}deg) scale(${s})`;
    this.focus = { x: px, y: py, until: this.time + 0.1 };
  }

  private arrive(f: Flight) {
    f.el.remove();
    f.land();
    this.gone = null;
    const see = (x: number, y: number, time: number) => {
      const p = this.toStage(x, y);
      this.focus = { x: p[0], y: p[1], until: this.time + time };
    };
    if (f.slot === "hat") {
      this.hat.x = -26;
      this.hat.v = 520;
      this.squash.v -= 3.4;
      this.earL.v -= 420;
      this.earR.v += 420;
      see(330, -120, 0.7);
    } else if (f.slot === "coat") {
      this.coat.x = 1.12;
      this.coat.v = -1;
      this.squash.v += 2.2;
      this.lean.v -= 40;
      this.arm.to = 48;
      see(250, 760, 0.75);
    } else if (f.slot === "boots") {
      this.boots.x = 0.86;
      this.boots.v = 2;
      see(330, 860, 0.8);
      this.later(0.42, () => this.jump(380));
    } else if (f.slot === "lamp") {
      this.lamp.v -= 190;
      this.flare.v += 14;
      this.squash.v -= 1.6;
      see(660, 270, 0.9);
    } else {
      const [x, y] = this.toStage(...anchors.friend);
      this.friendX.x = x;
      this.friendY.x = y;
      this.friendY.v = -320;
      this.arm.to = 118;
      this.squash.v += 1.4;
      see(20, 200, 1.1);
    }
    this.tail.v += 130;
    this.later(0.62, () => {
      this.mood("laugh");
      this.squash.v += 1.5;
      this.tail.v -= 190;
      this.tilt.v += 46;
    });
    this.later(0.9, () => {
      this.arm.to = f.slot === "friend" ? 100 : 8;
    });
    this.later(1.15, () => {
      this.arm.to = f.slot === "friend" ? 122 : 0;
    });
    this.later(1.7, () => {
      this.mood("calm");
      this.arm.to = 0;
    });
  }

  /** The look was saved: a proper jump, and the lamp flares. */
  cheer() {
    if (this.still) return;
    this.queue = [];
    this.mood("laugh");
    this.squash.v -= 3;
    this.later(0.12, () => this.jump(660));
    this.arm.to = 128;
    this.flare.v += 20;
    this.later(1.5, () => {
      this.mood("calm");
      this.arm.to = 0;
    });
  }

  private act(dt: number) {
    const due = this.queue.filter((q) => q.at <= this.time);
    this.queue = this.queue.filter((q) => q.at > this.time);
    for (const q of due) q.run();
    if (this.gone) this.gone.t = Math.min(1, this.gone.t + dt / 0.24);
    const f = this.flight;
    if (f) {
      f.t = Math.min(1, f.t + dt / flightTime);
      this.place(f);
      if (f.t === 1) {
        this.flight = null;
        this.arrive(f);
      }
    }
    // Eyes: the thing being tried on first, then the pointer, then a slow look around.
    const t = this.time;
    let gx = Math.sin(t * 0.43) * 0.45 + Math.sin(t * 0.19 + 2) * 0.35;
    let gy = Math.sin(t * 0.31 + 1) * 0.28;
    const seen =
      this.focus && this.focus.until > t
        ? this.focus
        : this.pointer && t - this.pointer.at < 5
          ? this.pointer
          : null;
    if (seen) {
      const [hx, hy] = this.toStage(340, 310);
      gx = clamp((seen.x - hx) / (300 * this.box.k), -1, 1);
      gy = clamp((seen.y - hy) / (320 * this.box.k), -1, 1);
    }
    this.lookX.to = gx;
    this.lookY.to = gy;
    this.lean.to = gx * 1.6;

    // The companion follows the pointer and goes home when the pointer leaves.
    const home = this.toStage(...anchors.friend);
    const chase = this.pointer?.busy ? null : this.pointer;
    const pad = 44;
    this.friendX.to = chase ? clamp(chase.x - 58, pad, this.box.w - pad) : home[0];
    this.friendY.to =
      (chase ? clamp(chase.y - 46, pad, this.box.h - pad) : home[1]) + Math.sin(t * 2.3) * 9;
    if (!chase) this.friendX.to += Math.sin(t * 1.1) * 8;

    if (t > this.twitchAt) {
      (Math.random() > 0.5 ? this.earL : this.earR).v += 260;
      this.twitchAt = t + 2 + Math.random() * 4;
    }
    this.turn = (this.turn + dt * (15 + Math.sin(t * 0.6) * 5)) % 360;
  }

  private step(dt: number) {
    if (this.hopV !== 0 || this.hop > 0) {
      this.hopV -= 3300 * dt;
      this.hop += this.hopV * dt;
      if (this.hop <= 0) {
        this.squash.v -= Math.min(5, -this.hopV * 0.0062);
        this.lamp.v += this.hopV * 0.09;
        this.earL.v -= 160;
        this.earR.v += 160;
        this.hop = 0;
        this.hopV = 0;
      }
    }
    const before = this.lean.v;
    for (const p of [
      this.squash,
      this.lean,
      this.lookX,
      this.lookY,
      this.tilt,
      this.earL,
      this.earR,
      this.tail,
      this.arm,
      this.hat,
      this.coat,
      this.boots,
      this.flare,
      this.friendX,
      this.friendY,
    ])
      p.step(dt);
    this.lamp.v -= (this.lean.v - before) * 1.6;
    this.lamp.step(dt);
  }

  private set(name: string, transform: string) {
    this.parts.get(name)?.setAttribute("transform", transform);
  }

  private draw() {
    const t = this.time;
    const n = (v: number) => v.toFixed(2);
    const calm = this.still ? 0 : 1;
    const breath = Math.sin(t * 2.1) * calm;
    const sy = clamp(this.squash.x, 0.72, 1.24) + breath * 0.006;
    const sx = 1 / Math.sqrt(sy);
    this.set(
      "root",
      `translate(340 ${n(757 - this.hop)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-340 -757)`,
    );
    const lift = clamp(1 - this.hop / 260, 0.4, 1);
    this.set("shadow", `translate(340 760) scale(${n(lift * sx)} ${n(lift)}) translate(-340 -760)`);
    this.set("body", `rotate(${n(this.lean.x)} 340 720)`);
    this.set("tail", `rotate(${n(this.tail.x * 0.5 + Math.sin(t * 1.5) * 4 * calm)} 262 606)`);
    const c = this.coat.x;
    this.set(
      "coat",
      `translate(340 440) scale(${n(c)} ${n(1 + (1 - c) * 0.4 + breath * 0.004)}) translate(-340 -440)`,
    );
    const b = this.boots.x;
    this.set("boots", `translate(340 757) scale(${n(2 - b)} ${n(b)}) translate(-340 -757)`);
    this.set("arm", `rotate(${n(this.arm.x + breath * 1.4)} 270 456)`);

    const lx = this.lookX.x;
    const ly = this.lookY.x;
    this.set(
      "head",
      `translate(${n(lx * 5)} ${n(ly * 5 + breath * 1.6)}) rotate(${n(lx * 3.4 + this.tilt.x)} 340 430)`,
    );
    const ears = ly * 5;
    this.set(
      "earL",
      `translate(${n(lx * -5)} ${n(ly * -4)}) rotate(${n(this.earL.x - ears - lx * 3)} 250 220)`,
    );
    this.set(
      "earR",
      `translate(${n(lx * -5)} ${n(ly * -4)}) rotate(${n(this.earR.x + ears - lx * 3)} 430 220)`,
    );
    this.set("mask", `translate(${n(lx * 9)} ${n(ly * 7)})`);
    this.set("face", `translate(${n(lx * 14)} ${n(ly * 10)})`);
    this.set("snout", `translate(${n(lx * 7)} ${n(ly * 4)})`);
    this.set("shine", `translate(${n(lx * 5)} ${n(ly * 5)})`);
    let lid = 1;
    if (t > this.blinkAt) {
      const p = (t - this.blinkAt) / 0.19;
      lid = Math.max(0.06, Math.abs(1 - p * 2));
      if (p > 1) {
        this.blinkAt = t + 1.4 + Math.random() * 3.6;
        lid = 1;
      }
    }
    this.set(
      "eyes",
      `translate(340 312) scale(${n(this.wide)} ${n(lid * this.wide)}) translate(-340 -312)`,
    );

    const out = (slot: Slot) => (this.gone?.slot === slot ? this.gone.t : 0);
    const h = out("hat");
    const press = clamp(this.hat.x / 260, -0.16, 0.16);
    this.set(
      "hat",
      `translate(${n(340 + lx * 3 + h * 50)} ${n(205 + Math.min(5, this.hat.x) + ly * 3 - h * 130)}) rotate(${n(h * 40)}) scale(${n((1 + press) * (1 - h))} ${n((1 - press) * (1 - h))})`,
    );
    const l = out("lamp");
    this.set(
      "lamp",
      `translate(632 ${n(206 - l * 30)}) rotate(${n(this.lamp.x - this.lean.x + Math.sin(t * 1.3) * 2.2 * calm)}) scale(${n(1 - l)})`,
    );

    // Light: a small unsteady flame, and three slow beams that light the trees as they pass.
    const flicker = this.still
      ? 0.9
      : 0.86 + Math.sin(t * 11) * 0.035 + Math.sin(t * 17.3 + 1) * 0.03 + Math.sin(t * 5.1) * 0.05;
    const power = clamp(flicker + this.flare.x * 0.5, 0.2, 1.5) * (1 - l * 0.7);
    this.parts.get("halo")?.setAttribute("opacity", n(Math.min(1, power * 0.8)));
    const [wx, wy] = this.toStage(632, 286 - this.hop);
    this.beams.style.transform = `translate(${n(wx)}px,${n(wy)}px) rotate(${n(this.turn)}deg)`;
    this.beams.style.opacity = n(Math.min(1, power * 0.8));
    this.wash.style.transform = `translate(${n(wx)}px,${n(wy)}px)`;
    this.wash.style.opacity = n(Math.min(1, power * 0.85));
    for (const { el, at } of this.lit) {
      const near = (1 + Math.cos(((this.turn - at) * 3 * Math.PI) / 180)) / 2;
      el.style.opacity = n(clamp(power * (0.24 + 0.8 * near * near), 0, 1));
    }

    const fr = out("friend");
    const roll = clamp(this.friendX.v * 0.05, -24, 24);
    this.friend.style.transform = `translate(${n(this.friendX.x)}px,${n(this.friendY.x)}px) rotate(${n(roll)}deg) scale(${n((1 - fr) * clamp(this.box.k / 0.78, 0.6, 1.15))})`;
  }
}
