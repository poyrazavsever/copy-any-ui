/**
 * The horse as numbers. One pure function turns a pace and a moment of the stride into shapes.
 * Units: withers 330 high, ground at y = 500, the horse looks to the right, so the near legs are
 * its right ones.
 */

export type LegName = "farHind" | "farFore" | "nearHind" | "nearFore";
export const LEGS: LegName[] = ["farHind", "farFore", "nearHind", "nearFore"];

type Gait = {
  /** When each hoof lands, as a part of one stride. */
  lands: Record<LegName, number>;
  /** Part of the stride a hoof stays on the ground. */
  duty: number;
  /** Seconds for one stride. */
  time: number;
  /** Half the way a hoof travels on the ground. */
  reach: number;
  foreLift: number;
  hindLift: number;
};

/** Walk: four beats, one hoof at a time, hind then fore on the same side. */
const WALK: Gait = {
  lands: { farHind: 0, farFore: 0.25, nearHind: 0.5, nearFore: 0.75 },
  duty: 0.62,
  time: 1.2,
  reach: 46,
  foreLift: 24,
  hindLift: 15,
};
/** Trot: two beats, diagonal pairs, a short moment in the air between them. */
const TROT: Gait = {
  lands: { farHind: 0, farFore: 0.5, nearHind: 0.5, nearFore: 1 },
  duty: 0.43,
  time: 0.78,
  reach: 54,
  foreLift: 52,
  hindLift: 32,
};
/** Canter on the right lead: outside hind, then the diagonal pair, then the leading fore. */
const CANTER: Gait = {
  lands: { farHind: 0, farFore: 0.27, nearHind: 0.27, nearFore: 0.5 },
  duty: 0.34,
  time: 0.7,
  reach: 70,
  foreLift: 56,
  hindLift: 36,
};

const TAU = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Pace 0 halt, 1 walk, 2 trot, 3 canter; anything between is a change of gait. */
export function gaitAt(pace: number) {
  const low = pace <= 2 ? WALK : TROT;
  const high = pace <= 2 ? TROT : CANTER;
  const t = soft(pace <= 2 ? pace - 1 : pace - 2);
  const lands = {} as Record<LegName, number>;
  for (const leg of LEGS) lands[leg] = mix(low.lands[leg], high.lands[leg], t);
  const go = soft(pace);
  const duty = mix(low.duty, high.duty, t);
  const time = mix(low.time, high.time, t) * mix(1.5, 1, go);
  const reach = mix(low.reach, high.reach, t);
  return {
    lands,
    duty,
    time,
    reach,
    foreLift: mix(low.foreLift, high.foreLift, t),
    hindLift: mix(low.hindLift, high.hindLift, t),
    go,
    /** Ground covered per second, so that a hoof on the ground does not slide. */
    speed: (2 * reach * go) / (duty * time),
  };
}

type P = { x: number; y: number };
const at = (p: P, len: number, a: number): P => ({
  x: p.x + Math.cos(a) * len,
  y: p.y + Math.sin(a) * len,
});
const rad = (d: number) => (d * Math.PI) / 180;

/** A limb part: the outline around two circles. */
function limb(a: P, ra: number, b: P, rb: number) {
  const d = Math.max(Math.hypot(b.x - a.x, b.y - a.y), Math.abs(ra - rb) + 0.1);
  const dir = Math.atan2(b.y - a.y, b.x - a.x);
  const open = Math.acos(clamp((ra - rb) / d, -1, 1));
  const a1 = at(a, ra, dir - open);
  const b1 = at(b, rb, dir - open);
  const b2 = at(b, rb, dir + open);
  const a2 = at(a, ra, dir + open);
  const wide = open > Math.PI / 2;
  return `M${r1(a1.x)} ${r1(a1.y)}L${r1(b1.x)} ${r1(b1.y)}A${rb} ${rb} 0 ${wide ? 1 : 0} 1 ${r1(b2.x)} ${r1(b2.y)}L${r1(a2.x)} ${r1(a2.y)}A${ra} ${ra} 0 ${wide ? 0 : 1} 1 ${r1(a1.x)} ${r1(a1.y)}Z`;
}

/** Joint between two bones; side -1 bends forward, 1 bends back. */
function joint(a: P, c: P, l1: number, l2: number, side: number): P {
  const d = clamp(Math.hypot(c.x - a.x, c.y - a.y), Math.abs(l1 - l2) + 1, l1 + l2 - 0.2);
  const inner = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return at(a, l1, Math.atan2(c.y - a.y, c.x - a.x) + side * inner);
}

/** Pastern angle during the swing: the hoof folds back, then reaches for the ground. */
function fold(u: number, most: number) {
  const keys = [
    [0, 0],
    [0.34, -most],
    [0.62, -most * 0.45],
    [0.9, 31],
    [1, 24],
  ];
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1] = keys[i];
    if (u <= t1) return mix(v0, v1, soft((u - t0) / (t1 - t0)));
  }
  return 24;
}

const PASTERN = 29;
const STAND: Record<LegName, number> = {
  farHind: 196,
  farFore: 428,
  nearHind: 172,
  nearFore: 412,
};

export type LegShape = { upper: string; lower: string; sock: string; hoof: string; down: boolean };
export type Pose = {
  body: string;
  neck: string;
  tail: string;
  ribbonA: string;
  ribbonB: string;
  shadow: number;
  legs: Record<LegName, LegShape>;
};

export function poseAt(pace: number, stride: number, clock = 0): Pose {
  const g = gaitAt(pace);
  const wrap = stride - Math.floor(stride);
  const trot = clamp(1 - Math.abs(pace - 2));
  const canter = clamp(pace - 2);
  const walk = clamp(1 - Math.abs(pace - 1));

  // The trunk: level at walk, two small bounces at trot, a slow rock at canter.
  const bounce =
    -trot * 8 * Math.cos(2 * TAU * (wrap + 0.05)) -
    canter * 11 * Math.cos(TAU * (wrap + 0.1)) -
    walk * 1.5 * Math.cos(2 * TAU * wrap);
  const sink = 2 + trot * 3 + canter * 7;
  const pitch = -canter * 4.6 * Math.cos(TAU * (wrap - 0.02));
  const turn = rad(pitch);
  const mid = { x: 300, y: 250 };
  const onBody = (x: number, y: number): P => ({
    x: mid.x + (x - mid.x) * Math.cos(turn) - (y - mid.y) * Math.sin(turn),
    y: mid.y + (x - mid.x) * Math.sin(turn) + (y - mid.y) * Math.cos(turn) + bounce + sink,
  });

  const legs = {} as Record<LegName, LegShape>;
  for (const name of LEGS) {
    const fore = name.endsWith("Fore");
    const far = name.startsWith("far");
    const raw = stride - g.lands[name] + 4;
    const t = raw - Math.floor(raw);
    const down = t < g.duty;
    const home = mix(STAND[name], fore ? 414 : 190, g.go);
    const front = home + g.reach * g.go + (fore ? canter * 8 : 0);
    const back = home - g.reach * g.go;

    // Where the hoof stands, and the fetlock above it.
    const planted = (k: number) => {
      const x = mix(front, back, k);
      const roll = soft((k - 0.72) / 0.28) * g.go;
      const angle = mix(24 + Math.sin(clamp(k / 0.8) * Math.PI) * 12 * g.go, 0, roll);
      const tip = rad(Math.max(0, 24 - angle));
      const toe = { x: x + 14, y: 500 };
      const hoof = {
        x: toe.x - (14 * Math.cos(tip) - 15 * Math.sin(tip)),
        y: toe.y - (14 * Math.sin(tip) + 15 * Math.cos(tip)),
      };
      return { hoof, angle, fetlock: at(hoof, -PASTERN, rad(90 - angle)) };
    };

    let hoof: P;
    let fetlock: P;
    let angle: number;
    if (down) {
      ({ hoof, angle, fetlock } = planted(t / g.duty));
    } else {
      const u = (t - g.duty) / (1 - g.duty);
      const from = planted(1).fetlock;
      const to = planted(0).fetlock;
      const lift = (fore ? g.foreLift : g.hindLift) * g.go;
      const rise = Math.sin(Math.PI * u ** (fore ? 0.85 : 0.8)) ** 1.15;
      angle = mix(24, fold(u, mix(38, 72, clamp(pace - 1))), g.go);
      fetlock = { x: mix(from.x, to.x, soft(u)), y: mix(from.y, to.y, u) - lift * rise };
      hoof = at(fetlock, PASTERN, rad(90 - angle));
      if (hoof.y > 485) {
        fetlock.y -= hoof.y - 485;
        hoof.y = 485;
      }
    }

    const reach = hoof.x - home;
    const tip = Math.max(0, 24 - angle);
    let upper: string;
    let knee: P;
    if (fore) {
      const shoulder = onBody(424, 262);
      let elbow = onBody((far ? 410 : 400) + reach * 0.16, 310);
      const gap = Math.hypot(fetlock.x - elbow.x, fetlock.y - elbow.y) - 149;
      if (gap > 0) elbow = at(elbow, gap, Math.atan2(fetlock.y - elbow.y, fetlock.x - elbow.x));
      knee = joint(elbow, fetlock, 91, 58.5, -1);
      const below = at(knee, 12, Math.atan2(elbow.y - knee.y, elbow.x - knee.x));
      upper =
        limb(shoulder, far ? 32 : 35, elbow, 25) +
        limb(elbow, 25, below, 12.5) +
        limb(below, 12.5, knee, 13);
    } else {
      const hip = onBody(far ? 198 : 190, 228);
      const swing = down ? 0 : Math.max(0, 458 - fetlock.y) * 0.3;
      const thigh = rad(57 - reach * 0.3 - swing);
      let stifle = at(hip, 80, thigh);
      const gap = Math.hypot(fetlock.x - stifle.x, fetlock.y - stifle.y) - 184;
      if (gap > 0) stifle = at(stifle, gap, Math.atan2(fetlock.y - stifle.y, fetlock.x - stifle.x));
      knee = joint(stifle, fetlock, 105, 80, 1);
      const shin = Math.atan2(stifle.y - knee.y, stifle.x - knee.x);
      const buttock = at(hip, 40, rad(112) + turn);
      const heel = at(knee, 9, shin + rad(118));
      upper =
        limb(hip, 50, stifle, 31) +
        limb(buttock, 43, at(stifle, 34, shin + Math.PI), 25) +
        limb(stifle, 31, at(knee, 20, shin), 13.5) +
        limb(at(knee, 20, shin), 13.5, knee, 13.5) +
        limb(at(knee, 30, shin), 7, heel, 6);
    }
    const along = (k: number): P => ({
      x: mix(knee.x, fetlock.x, k),
      y: mix(knee.y, fetlock.y, k),
    });
    const spin = rad(tip);
    const edge = (x: number, y: number) =>
      `${r1(hoof.x + x * Math.cos(spin) - y * Math.sin(spin))} ${r1(hoof.y + x * Math.sin(spin) + y * Math.cos(spin))}`;
    legs[name] = {
      upper,
      lower:
        limb(knee, fore ? 12.5 : 13, along(0.35), 8.4) +
        limb(along(0.35), 8.4, along(0.85), 8.4) +
        limb(along(0.8), 8.4, fetlock, 10.4) +
        limb(fetlock, 10.4, hoof, 9.6),
      sock:
        limb(along(0.55), 8.9, along(0.85), 8.9) +
        limb(along(0.8), 8.9, fetlock, 10.9) +
        limb(fetlock, 10.9, hoof, 10.2),
      hoof: `M${edge(-10, -3)}L${edge(9, -5)}L${edge(18, 15)}L${edge(-13, 15)}Z`,
      down: down || g.go < 0.02,
    };
  }

  // Tail and ribbon hang at rest and stream back with speed.
  const wind = clamp(g.speed / 560);
  const sway = Math.sin(clock * 2.1) * (3 + 7 * g.go);
  const beat = Math.sin(TAU * wrap) * (trot * 6 + canter * 13);
  const tail = (() => {
    const s = { x: 153, y: 194 };
    const a = { x: mix(122, 92, wind) + beat * 0.3, y: mix(214, 184, wind) };
    const b = { x: mix(128, 58, wind) + sway * 0.5, y: mix(320, 262, wind) + beat };
    const e = { x: mix(136, 20, wind) + sway, y: mix(424, 336, wind) + beat * 1.4 };
    return `M${s.x} ${s.y - 6}C${r1(a.x + 6)} ${r1(a.y - 16)} ${r1(b.x - 24)} ${r1(b.y - 40)} ${r1(b.x - 20)} ${r1(b.y)}C${r1(b.x - 18)} ${r1(b.y + 50)} ${r1(e.x - 12)} ${r1(e.y - 30)} ${r1(e.x)} ${r1(e.y)}C${r1(e.x + 22)} ${r1(e.y - 34)} ${r1(b.x + 34)} ${r1(b.y + 42)} ${r1(b.x + 28)} ${r1(b.y - 6)}C${r1(b.x + 24)} ${r1(b.y - 50)} ${r1(a.x + 24)} ${r1(a.y + 22)} ${s.x + 6} ${s.y + 20}Z`;
  })();

  const strip = (len: number, droop: number, late: number) => {
    const wave = (k: number) =>
      Math.sin(clock * mix(2, 11, wind) - k * 4.4 - late) * mix(1.5, 11, wind) * k;
    const dir = rad(mix(98, 186, soft(wind * 1.5)) - droop);
    const spot = (k: number, off: number) => {
      const side = wave(k) + off;
      return `${r1(446 + Math.cos(dir) * len * k - Math.sin(dir) * side)} ${r1(154 + Math.sin(dir) * len * k + Math.cos(dir) * side)}`;
    };
    return `M${spot(0, -4)}C${spot(0.33, -7)} ${spot(0.66, -7)} ${spot(1, -8)}L${spot(0.92, 0)}L${spot(1, 8)}C${spot(0.66, 7)} ${spot(0.33, 7)} ${spot(0, 4)}Z`;
  };

  const nod =
    walk * 2.6 * Math.sin(2 * TAU * (wrap + 0.1)) +
    trot * 0.8 * Math.sin(2 * TAU * wrap) +
    canter * (5 + 4.5 * Math.cos(TAU * (wrap - 0.45)));

  return {
    body: `translate(0 ${r1(bounce + sink)}) rotate(${Math.round(pitch * 100) / 100} 300 250)`,
    neck: `rotate(${Math.round(nod * 100) / 100} 424 236)`,
    tail,
    ribbonA: strip(92, 0, 0),
    ribbonB: strip(74, 20, 1.2),
    shadow: Math.round((1 + (bounce - 4) * 0.006) * 1000) / 1000,
    legs,
  };
}
