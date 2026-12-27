import {
  type Cloth,
  type DyeId,
  isClean,
  type Kind,
  makeCloth,
  packets,
  SIZE,
  soak,
  toBytes,
} from "./dyeing";
import { flatPainter } from "./flat";
import { type Colours, glPainter, type Painter, type Piece } from "./gl";

/**
 * hang: three finished scarves. fold: a new white cloth is on its way. ready: a clean packet over the bath.
 * dyed: it has been in. open: unfolding.
 */
export type Phase = "hang" | "fold" | "ready" | "dyed" | "open";

export type Parts = {
  scene: HTMLElement;
  canvas: HTMLCanvasElement;
  slots: HTMLElement[];
  thread: HTMLElement;
  handle: HTMLElement;
  bath: HTMLElement;
  water: SVGPathElement;
  drops: SVGCircleElement[];
};

const out = (t: number) => 1 - (1 - t) ** 3;
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const line = (t: number) => t;
const WAVES = 64;
const GAP = 26;

type Tween = {
  from: number;
  to: number;
  at: number;
  long: number;
  ease: (t: number) => number;
  set: (v: number) => void;
  done: () => void;
};

export class Studio {
  phase: Phase = "hang";
  kind: Kind;
  dye: DyeId = "indigo";
  onPhase: (p: Phase) => void = () => {};
  onDepth: (d: number) => void = () => {};

  private parts: Parts;
  private painter: Painter;
  private cloth: Cloth;
  private bytes = new Uint8Array(SIZE * 4);
  private pieces: Piece[];
  /** How far each scarf is pulled up out of sight. */
  private lift = [0, 0, 0];
  private zoomed = 1;
  /** How deep the packet is, 0 to 1, and where it wants to be. */
  private depth = 0;
  private goal = 0;
  private held = false;
  private wet = 0;
  private side = 0;
  private yaw = 0;
  private box = { w: 1, h: 1, surface: 1, bottom: 1 };
  private slots = [0, 1, 2].map(() => ({ x: 0, y: 0, w: 1 }));
  private water = new Float32Array(WAVES);
  private speed = new Float32Array(WAVES);
  private falling: { x: number; y: number; v: number; on: boolean }[];
  private tweens: Tween[] = [];
  private run = 0;
  private frame = 0;
  private last = 0;
  private clock = 0;
  private wind = 0.5;
  private awake = 9;
  private visible = true;
  private calm: boolean;
  private stop: (() => void)[] = [];

  static start(parts: Parts, colours: Colours, first: { kind: Kind }[], maps: Uint8Array[]) {
    const painter = glPainter(parts.canvas, colours) ?? flatPainter(parts.canvas, colours);
    return painter ? new Studio(parts, painter, first, maps) : null;
  }

  private constructor(parts: Parts, painter: Painter, first: { kind: Kind }[], maps: Uint8Array[]) {
    this.parts = parts;
    this.painter = painter;
    this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.kind = first[1].kind;
    this.cloth = makeCloth(this.kind);
    this.falling = parts.drops.map(() => ({ x: 0, y: 0, v: 0, on: false }));
    this.pieces = first.map((f, i) => ({
      folded: 0,
      kind: f.kind,
      x: 0,
      y: 0,
      scale: 1,
      yaw: 0,
      seed: i * 2.1 + 0.6,
    }));
    maps.forEach((m, i) => {
      painter.dye(i, m);
    });
    this.measure();
    const size = new ResizeObserver(() => this.measure());
    size.observe(parts.scene);
    const look = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      this.wake();
    });
    look.observe(parts.scene);
    const wake = () => this.wake();
    document.addEventListener("visibilitychange", wake);
    this.stop.push(
      () => size.disconnect(),
      () => look.disconnect(),
      () => document.removeEventListener("visibilitychange", wake),
    );
  }

  free() {
    cancelAnimationFrame(this.frame);
    this.run++;
    for (const f of this.stop) f();
    this.painter.free();
  }

  private measure() {
    const { scene, slots, bath, canvas } = this.parts;
    const s = scene.getBoundingClientRect();
    if (!s.width) return;
    const b = bath.getBoundingClientRect();
    this.box = { w: s.width, h: s.height, surface: b.top - s.top, bottom: b.bottom - s.top };
    this.slots = slots.map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width };
    });
    const ratio = Math.min(2, devicePixelRatio || 1);
    if (
      canvas.width !== Math.round(s.width * ratio) ||
      canvas.height !== Math.round(s.height * ratio)
    )
      this.painter.size(s.width, s.height, ratio);
    this.paint();
    this.wake();
  }

  /** Keep going: something moved, or somebody is here. The air settles when nobody is. */
  wake(seconds = 9) {
    this.awake = Math.max(this.awake, seconds);
    if (this.frame || !this.visible || document.hidden) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.step);
  }

  /** A pointer passing by moves the air. */
  breeze(amount: number) {
    if (this.calm) return;
    this.wind = Math.min(1.5, this.wind + amount);
    this.wake();
  }

  private to(
    from: number,
    to: number,
    long: number,
    ease: (t: number) => number,
    set: (v: number) => void,
  ) {
    return new Promise<void>((done) => {
      this.tweens.push({ from, to, at: 0, long: this.calm ? 0.01 : long, ease, set, done });
      this.wake();
    });
  }

  private set(phase: Phase) {
    this.phase = phase;
    this.onPhase(phase);
  }

  private show() {
    toBytes(this.cloth, this.bytes);
    this.painter.dye(1, this.bytes);
  }

  /** A new white cloth, folded this way. Can be called at any moment. */
  async fold(kind: Kind) {
    const run = ++this.run;
    this.tweens = [];
    this.held = false;
    this.goal = 0;
    const cloth = this.pieces[1];
    const before = this.phase;
    this.set("fold");
    if (before === "ready" && cloth.folded === 1) {
      // Still white: open it and fold it again.
      await this.to(cloth.folded, 0, 0.7, inOut, (v) => this.crease(v));
      if (run !== this.run) return;
    } else {
      // Up goes the finished one, and it takes the place of the older of its neighbours.
      const keep = before === "hang";
      const side = this.side ? 2 : 0;
      if (keep) this.side = 1 - this.side;
      const from = [...this.lift];
      const depth = this.depth;
      await this.to(
        0,
        1,
        0.42,
        (t) => t * t,
        (v) => {
          this.lift[1] = from[1] + (1 - from[1]) * v;
          this.depth = depth * (1 - v);
          if (keep) this.lift[side] = from[side] + (1 - from[side]) * v;
        },
      );
      if (run !== this.run) return;
      if (keep) {
        this.painter.swap(1, side);
        this.pieces[side].seed += 1.3;
      }
      this.crease(0);
      if (keep) void this.to(1, 0, 0.8, out, (v) => (this.lift[side] = v));
    }
    this.kind = kind;
    cloth.kind = kind;
    this.wet = 0;
    this.cloth = makeCloth(kind);
    this.show();
    // Whatever was still hanging out of sight comes down now.
    this.lift.forEach((l, i) => {
      if (l > 0 && !this.tweens.some((t) => t.from === 1 && i !== 1))
        void this.to(l, 0, 0.6, out, (v) => (this.lift[i] = v));
    });
    await this.to(0, 1, kind === "spiral" ? 1.3 : 1.9, line, (v) => this.crease(v));
    if (run !== this.run) return;
    this.set("ready");
  }

  private crease(v: number) {
    this.pieces[1].folded = v;
  }

  /** Down by itself, a good while under, and up again. */
  async dip() {
    if (this.phase !== "ready" && this.phase !== "dyed") return;
    const run = this.run;
    await this.to(this.depth, 0.62, 0.75, inOut, (v) => (this.goal = v));
    await this.to(0, 1, this.calm ? 1.6 : 1.5, line, () => {});
    // Without motion the cloth still needs its time in the bath.
    if (this.calm) {
      this.depth = 0.62;
      for (let i = 0; i < 170; i++) soak(this.cloth, this.dye, this.line());
      this.wet = 1;
    }
    if (run !== this.run) return;
    await this.to(this.goal, 0, 0.7, inOut, (v) => (this.goal = v));
  }

  async open() {
    if (this.phase !== "dyed") return;
    const run = ++this.run;
    this.tweens = [];
    this.goal = 0;
    this.held = false;
    this.set("open");
    this.wind = this.calm ? 0.5 : 1.1;
    await this.to(1, 0, this.kind === "spiral" ? 1.6 : 2.3, line, (v) => this.crease(v));
    if (run !== this.run) return;
    this.set("hang");
  }

  hold(on: boolean) {
    this.held = on;
    if (on) this.tweens = [];
    else this.goal = 0;
    this.wake();
  }
  /** Lower the packet: 0 hangs over the bath, 1 is all the way in. */
  lower(depth: number) {
    this.goal = Math.max(0, Math.min(1, depth));
    this.wake();
  }
  get deep() {
    return this.goal;
  }
  /** How many pixels lie between out and all the way in. */
  get travel() {
    const p = packets[this.kind];
    return GAP + (p.below + p.above) * this.size();
  }
  private size() {
    return this.slots[1].w * packets[this.kind].zoom * this.zoomed;
  }
  /** Where the surface cuts the packet, measured down from its middle in widths of cloth. */
  private line() {
    return (this.box.surface - this.place()) / this.size();
  }
  private place() {
    return (
      this.box.surface - packets[this.kind].below * this.size() - GAP + this.depth * this.travel
    );
  }

  private step = (now: number) => {
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    this.awake -= dt;

    for (const t of [...this.tweens]) {
      t.at += dt;
      const k = Math.min(1, t.at / t.long);
      t.set(t.from + (t.to - t.from) * t.ease(k));
      if (k === 1) {
        this.tweens = this.tweens.filter((x) => x !== t);
        t.done();
      }
    }

    const before = this.depth;
    this.depth += (this.goal - this.depth) * (1 - Math.exp(-dt * (this.held ? 16 : 9)));
    if (Math.abs(this.goal - this.depth) < 0.0005) this.depth = this.goal;
    const moved = this.depth - before;

    const packed = this.phase === "ready" || this.phase === "dyed";
    const p = packets[this.kind];
    const cut = this.line();
    const under = packed && cut < p.below;
    if (under) {
      const n = Math.max(1, Math.min(4, Math.round(dt * 115)));
      for (let i = 0; i < n; i++) soak(this.cloth, this.dye, cut);
      this.wet = 1;
      if (this.phase === "ready" && !isClean(this.cloth)) this.set("dyed");
      this.stir(this.slots[1].x, moved * 190 * (cut > -p.above ? 1 : 0.25));
    } else if (this.wet > 0 && packed) {
      // It goes on creeping for a moment after it comes out.
      soak(this.cloth, this.dye, Number.POSITIVE_INFINITY);
      const had = this.wet;
      this.wet = Math.max(0, this.wet - dt * 0.7);
      if (!this.calm && Math.floor(had * 5) !== Math.floor(this.wet * 5)) this.drip();
    }
    if (under || (this.wet > 0 && packed)) this.show();
    this.onDepth(this.depth);

    // The air dies down after a while with nobody around.
    const alive = this.calm ? 0 : Math.max(0, Math.min(1, this.awake / 3));
    this.clock += dt * alive;
    this.wind += (0.5 - this.wind) * (1 - Math.exp(-dt * 0.8));
    this.yaw = packed || this.pieces[1].folded > 0 ? Math.sin(this.clock * 0.9) * 0.22 : 0;

    const wavy = this.waves(dt);
    this.paint();
    const busy =
      this.tweens.length ||
      this.held ||
      this.depth !== this.goal ||
      under ||
      (packed && this.wet > 0) ||
      wavy;
    if ((busy || alive > 0) && this.visible && !document.hidden)
      this.frame = requestAnimationFrame(this.step);
    else this.frame = 0;
  };

  private stir(x: number, force: number) {
    if (this.calm) return;
    const at = (x / this.box.w) * (WAVES - 1);
    for (let i = 0; i < WAVES; i++) this.speed[i] += force * Math.exp(-(((i - at) / 2.4) ** 2));
  }

  private drip() {
    const free = this.falling.find((d) => !d.on);
    if (!free) return;
    free.on = true;
    free.x = this.slots[1].x + ((Math.round(this.wet * 50) * 7) % 13) - 6;
    free.y = this.place() + packets[this.kind].below * this.size();
    free.v = 0;
  }

  /** The surface as a row of points that pull at each other. */
  private waves(dt: number) {
    let most = 0;
    const { water, speed } = this;
    for (let i = 0; i < WAVES; i++) {
      const l = water[i ? i - 1 : i];
      const r = water[i < WAVES - 1 ? i + 1 : i];
      speed[i] += ((l + r - 2 * water[i]) * 420 - water[i] * 16) * dt;
      speed[i] *= Math.exp(-dt * 1.9);
    }
    for (let i = 0; i < WAVES; i++) {
      water[i] = Math.max(-16, Math.min(16, water[i] + speed[i] * dt));
      most = Math.max(most, Math.abs(water[i]), Math.abs(speed[i]) * 0.1);
    }
    for (const d of this.falling) {
      if (!d.on) continue;
      d.v += 1500 * dt;
      d.y += d.v * dt;
      if (d.y > this.box.surface) {
        d.on = false;
        this.stir(d.x, 34);
      }
      most = 9;
    }
    return most > 0.12;
  }

  private paint() {
    const { w, h, surface } = this.box;
    const p = packets[this.kind];
    const mid = this.pieces[1];
    const full = p.zoom * this.zoomed;
    this.pieces.forEach((c, i) => {
      const slot = this.slots[i];
      c.x = slot.x;
      c.y = slot.y - this.lift[i] * (slot.y + slot.w * 1.2);
      c.scale = slot.w;
      c.yaw = 0;
    });
    const k = mid.folded * mid.folded * (3 - 2 * mid.folded);
    mid.scale *= 1 + (full - 1) * k;
    mid.y += (this.place() - this.slots[1].y) * k;
    mid.yaw = this.yaw * k;
    this.painter.draw(this.pieces, { time: this.clock, wind: this.wind });

    const { thread, handle, water, drops } = this.parts;
    const size = this.size();
    const top = this.place() - p.above * size - this.lift[1] * this.slots[1].y;
    // The thread holds the packet at its highest point.
    const lean = this.kind === "triangle" ? (p.gx * p.y - p.gy * p.x) * size : 0;
    thread.style.transform = `translate(${mid.x + lean}px, 0) scaleY(${Math.max(0, top + 4)})`;
    thread.style.opacity = String(Math.max(0, k * 5 - 4));
    const packet = (p.above + p.below) * size;
    handle.style.width = `${Math.max(96, packet)}px`;
    handle.style.height = `${packet + 24}px`;
    handle.style.transform = `translate(${mid.x}px, ${this.place() - p.above * size - 12}px) translateX(-50%)`;

    let d = "";
    for (let i = 0; i < WAVES; i++)
      d += `${i ? "L" : "M"}${((i / (WAVES - 1)) * w).toFixed(1)} ${(20 + this.water[i]).toFixed(2)}`;
    water.setAttribute("d", `${d}L${w} ${h - surface + 20}L0 ${h - surface + 20}Z`);
    drops.forEach((c, i) => {
      const f = this.falling[i];
      c.setAttribute("cx", String(f.x));
      c.setAttribute("cy", String(f.y));
      c.style.opacity = f.on ? "1" : "0";
    });
  }
}
