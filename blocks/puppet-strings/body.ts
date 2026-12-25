/**
 * The physics of the heron: points joined by wooden links, hung on strings from a crossbar.
 * All lengths are in puppet units (one unit is one pixel at the main desktop size), the floor is y = 0, up is negative.
 * The puppet always faces left here and walks to the left; the drawing mirrors both when it goes the other way.
 */

const REST = {
  back: [-45, -376], // body, above the chest
  rump: [75, -356],
  hip: [0, -277],
  chest: [-85, -336],
  n1: [-128, -374],
  n2: [-124, -430],
  n3: [-92, -477],
  head: [-104, -533],
  beak: [-234, -512],
  kneeA: [27, -142],
  heelA: [20, -9],
  toeA: [-36, -5],
  kneeB: [5, -141],
  heelB: [-32, -9],
  toeB: [-88, -5],
  elbowA: [48, -348],
  tipA: [140, -326],
  elbowB: [48, -348],
  tipB: [140, -326],
} as const;

export type Joint = keyof typeof REST;
export type Point = { x: number; y: number; px: number; py: number };
type Link = { a: Joint; b: Joint; min: number; max: number; soft: number };

const HANG = 700; // height of the crossbar when the feet just touch the floor
const GRAVITY = 2900;

/** Where each string leaves the crossbar: along it, and a little across. */
export const STRINGS: { joint: Joint; at: [number, number]; slack: number; far?: boolean }[] = [
  { joint: "kneeB", at: [-22, -9], slack: 6, far: true },
  { joint: "tipB", at: [62, -12], slack: 0, far: true },
  { joint: "head", at: [-150, 0], slack: 0 },
  { joint: "back", at: [-46, 0], slack: 0 },
  { joint: "rump", at: [84, 0], slack: 0 },
  { joint: "kneeA", at: [-2, 11], slack: 6 },
  { joint: "tipA", at: [132, 8], slack: 0 },
];

/** What a trick asks of the hand: how the bar tilts and how much each string is pulled in. */
export type Pose = {
  tilt: number;
  x: number;
  y: number;
  pull: Partial<Record<Joint, number>>;
};

const between = (a: readonly number[], b: readonly number[]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]);

export class Heron {
  joints = Object.fromEntries(
    Object.entries(REST).map(([k, [x, y]]) => [k, { x, y, px: x, py: y }]),
  ) as Record<Joint, Point>;
  /** The crossbar. */
  bar = { x: 0, y: -HANG, tilt: 0 };
  /** Strings that hang loose, for the drawing. */
  length: Record<string, number> = {};
  private links: Link[] = [];

  constructor() {
    const rigid = (...names: Joint[]) => {
      for (const [i, a] of names.entries())
        for (const b of names.slice(i + 1)) this.link(a, b, 1, 1);
    };
    rigid("back", "rump", "hip", "chest");
    this.link("chest", "n1", 1, 1);
    this.link("n1", "n2", 1, 1);
    this.link("n2", "n3", 1, 1);
    this.link("n3", "head", 1, 1);
    this.link("head", "beak", 1, 1);
    // The neck likes its curve and the head likes to look ahead, but both can give.
    this.link("back", "n1", 0.86, 1.15, 0.5);
    this.link("chest", "n2", 0.93, 1.05, 0.12);
    this.link("n1", "n3", 0.93, 1.04, 0.12);
    this.link("n2", "head", 0.95, 1.04, 0.12);
    this.link("n3", "beak", 0.97, 1.05, 0.3);
    for (const s of ["A", "B"] as const) {
      this.link("hip", `knee${s}`, 1, 1);
      this.link(`knee${s}`, `heel${s}`, 1, 1);
      this.link(`heel${s}`, `toe${s}`, 1, 1);
      this.link("hip", `heel${s}`, 0.42, 1.02);
      this.link(`knee${s}`, `toe${s}`, 0.9, 1.12, 0.6);
      this.link("back", `elbow${s}`, 1, 1);
      this.link(`elbow${s}`, `tip${s}`, 1, 1);
      this.link("back", `tip${s}`, 0.8, 1.02, 0.4);
    }
  }

  private link(a: Joint, b: Joint, min: number, max: number, soft = 1) {
    const d = between(REST[a], REST[b]);
    this.links.push({ a, b, min: d * min, max: d * max, soft });
  }

  anchor(at: readonly number[]) {
    const c = Math.cos(this.bar.tilt);
    const s = Math.sin(this.bar.tilt);
    return { x: this.bar.x + at[0] * c - at[1] * s, y: this.bar.y + at[0] * s + at[1] * c };
  }

  /** One step of time. Returns how fast the fastest joint moves. */
  step(dt: number, pull: Pose["pull"]) {
    let fastest = 0;
    for (const [name, p] of Object.entries(this.joints)) {
      const vx = (p.x - p.px) * 0.988;
      const vy = (p.y - p.py) * 0.988;
      fastest = Math.max(fastest, Math.hypot(vx, vy) / dt);
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + GRAVITY * dt * dt;
      // A heron's knee only folds backward.
      if (name.startsWith("knee")) p.x += 500 * dt * dt;
    }
    for (let i = 0; i < 18; i++) {
      for (const l of this.links) {
        const a = this.joints[l.a];
        const b = this.joints[l.b];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const goal = Math.min(l.max, Math.max(l.min, d));
        if (goal === d) continue;
        const k = ((d - goal) / d) * 0.5 * l.soft;
        a.x += dx * k;
        a.y += dy * k;
        b.x -= dx * k;
        b.y -= dy * k;
      }
      // A string can go slack, it can never get longer.
      for (const s of STRINGS) {
        const p = this.joints[s.joint];
        const o = this.anchor(s.at);
        const max =
          between([s.at[0], s.at[1] - HANG], REST[s.joint]) + s.slack - (pull[s.joint] ?? 0);
        this.length[s.joint] = max;
        const dx = p.x - o.x;
        const dy = p.y - o.y;
        const d = Math.hypot(dx, dy);
        if (d > max) {
          p.x = o.x + (dx / d) * max;
          p.y = o.y + (dy / d) * max;
        }
      }
      // The floor: wood on wood, it holds what stands on it.
      for (const [name, p] of Object.entries(this.joints)) {
        const low = name.startsWith("heel") ? -9 : name.startsWith("toe") ? -5 : -14;
        if (p.y > low) {
          p.y = low;
          p.x += (p.px - p.x) * 0.3;
          p.py = low;
        }
      }
    }
    return fastest;
  }
}

export { HANG };

const smooth = (a: number, b: number, t: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * u * (u * (u * 6 - 15) + 10);
};

export type Trick = "bow" | "wave" | "dance";

/** Length of a trick, its most telling moment, and the hand that plays it. */
export const TRICKS: Record<Trick, { time: number; peak: number; pose: (t: number) => Pose }> = {
  bow: {
    time: 2.5,
    peak: 1.2,
    pose: (t) => {
      const k = smooth(0, 0.75, t) - smooth(1.45, 2.4, t);
      return {
        tilt: -0.3 * k,
        x: 0,
        y: 22 * k,
        pull: {
          head: -215 * k,
          rump: -22 * k,
          kneeA: -90 * k,
          kneeB: -90 * k,
          tipA: 60 * k,
          tipB: 60 * k,
        },
      };
    },
  },
  wave: {
    time: 2.7,
    peak: 1,
    pose: (t) => {
      const k = smooth(0, 0.55, t) - smooth(2.05, 2.7, t);
      return {
        tilt: 0.06 * k,
        x: 0,
        y: 0,
        pull: { tipA: (205 + 62 * Math.sin(t * 11.5)) * k, head: 12 * k },
      };
    },
  },
  dance: {
    time: 4.8,
    peak: 0.9,
    pose: (t) => {
      const k = smooth(0, 0.3, t) - smooth(4.3, 4.8, t);
      const w = (t / 0.6) * Math.PI; // one step every 0.6 seconds
      const left = Math.max(0, Math.sin(w));
      const right = Math.max(0, -Math.sin(w));
      return {
        tilt: 0.11 * Math.sin(w) * k,
        x: 34 * Math.sin(w / 2) * k,
        y: -20 * Math.abs(Math.sin(w)) * k,
        pull: {
          kneeA: 105 * left * k,
          kneeB: 105 * right * k,
          tipA: (70 + 90 * right) * k,
          tipB: (70 + 90 * left) * k,
          head: 26 * Math.sin(w * 2) * k,
        },
      };
    },
  },
};
