import { HOOP, type Vec } from "./mesh";
import { type Hue, hues, type Kind, kinds, worth } from "./rules";
import { makeWater } from "./water";

/*
 * Everything that moves. One unit is half the pond, about a metre. The hook is a weight on a line of
 * changing length, the line hangs on the tip of a rod that gives way, and the floats drift with a
 * current that goes round.
 */

export const STEP = 1 / 120;
const COUNT = 11;
const TIP = 0.98;
const SHORT = 0.42;
const LONG = 0.935;
const radius: Record<Kind, number> = { boat: 0.125, fish: 0.115, buoy: 0.108 };
const pace: Record<Kind, number> = { boat: 1, fish: 1.32, buoy: 0.76 };

export type Float = {
  id: number;
  kind: Kind;
  hue: Hue;
  x: number;
  z: number;
  y: number;
  vx: number;
  vz: number;
  /** Heading and its speed, then how far it leans along x and z. */
  turn: number;
  spin: number;
  lean: [number, number];
  tilt: [number, number];
  lane: number;
  state: "swim" | "held" | "thrown" | "away";
  t: number;
  size: number;
  points: number;
  fly: Vec;
};
export type Drop = { p: Vec; v: Vec; r: number };

export type News = {
  /** The hook went under without anything on it. */
  dip(): void;
  splash(): void;
  caught(kind: Kind, hue: Hue, at: Vec): number;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Small numbers that look random and are the same for everybody. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export type Pond = ReturnType<typeof makePond>;

export function makePond(news: News) {
  const water = makeWater();
  const floats: Float[] = [];
  let drops: Drop[] = [];
  let made = 0;
  let time = 0;
  /** 0 is still water, 1 the first second of a round, more towards its end. */
  let current = 1;

  const aim = { x: 0.3, z: 0.42 };
  const hand = { x: 0.3, z: 0.42, vx: 0, vz: 0 };
  const bend = { y: 0, v: 0 };
  let length = SHORT;
  const hook = { p: [0.3, TIP - SHORT, 0.42] as Vec, v: [0, 0, 0] as Vec };
  /** -1 while the hook hangs ready, otherwise seconds since it was let down. */
  let dip = -1;
  let held: Float | null = null;
  let wet = false;

  const fresh = (angle: number, state: Float["state"]): Float => {
    const n = made++;
    /* Every eleven floats bring five boats, three fishes and three buoys. */
    const kind = kinds[[1, 0, 1, 2, 1, 0, 2, 1, 0, 1, 2][n % 11]];
    const lane = kind === "fish" ? 0.6 + noise(n) * 0.08 : 0.68 + noise(n) * 0.1;
    return {
      id: n,
      kind,
      hue: hues[Math.floor(noise(n + 40) * 2.999)],
      x: Math.cos(angle) * lane,
      z: Math.sin(angle) * lane,
      y: 0,
      vx: 0,
      vz: 0,
      turn: -angle + Math.PI / 2 + Math.PI,
      spin: 0,
      lean: [0, 0],
      tilt: [0, 0],
      lane,
      state,
      t: 0,
      size: 1,
      points: worth[kind].points,
      fly: [0, 0, 0],
    };
  };

  const fill = () => {
    floats.length = 0;
    made = 0;
    held = null;
    drops = [];
    dip = -1;
    for (let i = 0; i < COUNT; i++)
      floats.push(fresh((i / COUNT) * Math.PI * 2 + noise(i + 9) * 0.16 + 0.2, "swim"));
    /* The first colours are chosen, so that the first view is a balanced one. */
    floats.forEach((f, i) => {
      f.hue = hues[[2, 0, 1, 0, 0, 1, 2, 1, 2, 2, 1][i]];
    });
  };
  fill();

  /** A new float comes up in the widest gap of the ring. */
  const replace = (old: Float) => {
    const angles = floats
      .filter((f) => f !== old && f.state === "swim")
      .map((f) => Math.atan2(f.z, f.x))
      .sort((a, b) => a - b);
    let best = { gap: 0, at: 0 };
    angles.forEach((a, i) => {
      const next = i + 1 < angles.length ? angles[i + 1] : angles[0] + Math.PI * 2;
      if (next - a > best.gap) best = { gap: next - a, at: (a + next) / 2 };
    });
    Object.assign(old, fresh(best.at, "swim"), { t: -1, y: -0.3 });
    water.push(old.x, old.z, 0.012, 0.13);
  };

  const spray = (at: Vec, many: number, force: number) => {
    for (let i = 0; i < many && drops.length < 40; i++) {
      const a = noise(time * 91 + i * 7.3) * Math.PI * 2;
      const f = force * (0.4 + noise(time * 57 + i * 3.1) * 0.8);
      drops.push({
        p: [at[0] + Math.cos(a) * 0.02, Math.max(0.005, at[1]), at[2] + Math.sin(a) * 0.02],
        v: [Math.cos(a) * f * 0.5, f, Math.sin(a) * f * 0.5],
        r: 0.006 + noise(i + time) * 0.006,
      });
    }
  };

  const swim = (f: Float) => {
    const far = Math.hypot(f.x, f.z) || 1;
    const [nx, nz] = [f.x / far, f.z / far];
    const flow = 0.215 * current * pace[f.kind];
    const lane = f.lane + Math.sin(time * 0.5 + f.id * 2.1) * 0.035;
    const inward = (lane - far) * 1.3;
    /* Clockwise as seen from above, the way the pointer of a clock goes. */
    const wx = -nz * flow + nx * inward;
    const wz = nx * flow + nz * inward;
    f.vx += (wx - f.vx) * 1.9 * STEP;
    f.vz += (wz - f.vz) * 1.9 * STEP;
    f.x += f.vx * STEP;
    f.z += f.vz * STEP;
    const now = Math.hypot(f.x, f.z);
    const edge = 0.985 - radius[f.kind];
    if (now > edge) {
      f.x *= edge / now;
      f.z *= edge / now;
      const out = f.vx * nx + f.vz * nz;
      if (out > 0) {
        f.vx -= 1.5 * out * nx;
        f.vz -= 1.5 * out * nz;
      }
    }
    if (f.kind === "buoy") f.spin += (0.5 * current - f.spin) * 0.8 * STEP;
    else {
      const to = Math.atan2(-f.vz, f.vx);
      const off = Math.atan2(Math.sin(to - f.turn), Math.cos(to - f.turn));
      const wag = f.kind === "fish" ? Math.sin(time * 7 + f.id) * 1.6 * Math.min(1, current) : 0;
      f.spin += (off * 9 + wag - f.spin * 3.4) * STEP;
    }
    f.turn += f.spin * STEP;

    /* The hull rides on the waves it meets, and makes its own. */
    const w = water.feel(f.x, f.z);
    const swell = Math.sin(time * 2.1 + f.id * 1.7) * 0.05 * Math.min(1, current);
    f.y += (w.y * 1.6 + swell * 0.1 - f.y) * 9 * STEP;
    const want = [
      w.sz * 1.5 + swell * 0.8,
      -w.sx * 1.5 + Math.cos(time * 1.7 + f.id) * 0.035 * Math.min(1, current),
    ];
    for (const k of [0, 1]) {
      f.tilt[k] += ((want[k] - f.lean[k]) * 60 - f.tilt[k] * 5) * STEP;
      f.lean[k] = clamp(f.lean[k] + f.tilt[k] * STEP, -0.34, 0.34);
    }
    const v = Math.hypot(f.vx, f.vz);
    if (v > 0.02) {
      const [dx, dz] = [f.vx / v, f.vz / v];
      const r = radius[f.kind];
      water.push(f.x + dx * r, f.z + dz * r, 0.00125 * v, 0.06);
      water.push(f.x - dx * r, f.z - dz * r, -0.00125 * v, 0.06);
    }
  };

  const bump = () => {
    for (let i = 0; i < floats.length; i++)
      for (let j = i + 1; j < floats.length; j++) {
        const [a, b] = [floats[i], floats[j]];
        if (a.state !== "swim" || b.state !== "swim") continue;
        const [dx, dz] = [b.x - a.x, b.z - a.z];
        const d = Math.hypot(dx, dz) || 1;
        const near = (radius[a.kind] + radius[b.kind]) * 1.06;
        if (d >= near) continue;
        const [nx, nz] = [dx / d, dz / d];
        const push = (near - d) / 2;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;
        const rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
        if (rel > 0) continue;
        const hit = -rel * 0.85;
        a.vx -= nx * hit;
        a.vz -= nz * hit;
        b.vx += nx * hit;
        b.vz += nz * hit;
        const side = (b.vx - a.vx) * -nz + (b.vz - a.vz) * nx;
        a.spin += side * 2.4 + hit * 3;
        b.spin += side * 2.4 - hit * 3;
        a.tilt[0] += nz * hit * 3;
        b.tilt[0] -= nz * hit * 3;
        water.push(a.x + nx * radius[a.kind], a.z + nz * radius[a.kind], hit * 0.03, 0.06);
      }
  };

  const fish = () => {
    /* The hand moves the rod, but a rod has weight. */
    const stiff = 260;
    hand.vx += ((aim.x - hand.x) * stiff - hand.vx * 30) * STEP;
    hand.vz += ((aim.z - hand.z) * stiff - hand.vz * 30) * STEP;
    hand.x += hand.vx * STEP;
    hand.z += hand.vz * STEP;

    if (dip >= 0) {
      dip += STEP;
      if (held) {
        const t = clamp(held.t / 0.62, 0, 1);
        length = length + (SHORT - length) * (1 - Math.exp(-STEP * (2 + t * 7)));
      } else {
        const down = 0.36;
        const stay = 0.13;
        const up = 0.44;
        const at =
          dip < down
            ? (dip / down) ** 1.7
            : dip < down + stay
              ? 1
              : 1 - smooth(clamp((dip - down - stay) / up, 0, 1));
        length = SHORT + (LONG - SHORT) * at;
        if (dip > down + stay + up) {
          dip = -1;
        }
      }
    }

    /* The tip of the rod is a spring; what hangs on it pulls it down. */
    const load = held && held.state === "held" ? 0.115 : 0.012;
    bend.v += ((load - bend.y) * 210 - bend.v * 7.5) * STEP;
    bend.y += bend.v * STEP;
    const tip: Vec = [hand.x, TIP - bend.y, hand.z];

    /* The pendulum: gravity, a little air, and a line that never gets longer than it is. */
    const { p, v } = hook;
    v[1] -= 9.8 * STEP;
    const drag = p[1] < 0.03 ? 9 : held ? 1.5 : 4.2;
    const was: Vec = [...p];
    for (const k of [0, 1, 2]) {
      v[k] *= 1 - drag * STEP;
      p[k] += v[k] * STEP;
    }
    const line: Vec = [p[0] - tip[0], p[1] - tip[1], p[2] - tip[2]];
    const far = Math.hypot(...line);
    if (far > length) for (const k of [0, 1, 2]) p[k] = tip[k] + (line[k] * length) / far;
    for (const k of [0, 1, 2]) v[k] = clamp((p[k] - was[k]) / STEP, -6, 6);

    const under = p[1] - 0.09 < 0.0;
    if (under !== wet && !held) {
      if (Math.hypot(p[0], p[2]) < 0.97) {
        water.push(p[0], p[2], under ? -0.02 : 0.009, 0.05);
        spray([p[0], 0.01, p[2]], under ? 7 : 3, under ? 0.85 : 0.5);
        if (under) news.splash();
      }
      wet = under;
    }

    if (dip >= 0 && !held)
      for (const f of floats) {
        if (f.state !== "swim" || f.t < 0) continue;
        const [dx, dz] = [p[0] - f.x, p[2] - f.z];
        const d = Math.hypot(dx, dz);
        const over = p[1] - 0.075 - (f.y + HOOP[f.kind]);
        if (over < 0.03 && over > -0.075 && d < worth[f.kind].reach) {
          held = f;
          f.state = "held";
          f.t = 0;
          f.points = news.caught(f.kind, f.hue, [f.x, HOOP[f.kind], f.z]);
          bend.v += 1.7;
          water.push(f.x, f.z, -0.02, 0.12);
          spray([f.x, 0.02, f.z], 14, 1.15);
          break;
        }
        /* Too late: the hook is beside the hull and only shoves it. */
        if (over <= -0.075 && d < radius[f.kind]) {
          const [nx, nz] = d > 1e-4 ? [dx / d, dz / d] : [1, 0];
          p[0] += nx * (radius[f.kind] - d) * 0.35;
          p[2] += nz * (radius[f.kind] - d) * 0.35;
          f.vx -= nx * 2.4 * STEP;
          f.vz -= nz * 2.4 * STEP;
          f.spin += (nx * -f.vz + nz * f.vx) * 14 * STEP;
          f.tilt[0] -= nz * 5 * STEP;
          f.tilt[1] += nx * 5 * STEP;
        }
      }
  };

  const carry = (f: Float) => {
    f.t += STEP;
    if (f.state === "held") {
      const { p, v } = hook;
      f.x = p[0];
      f.y = p[1] - 0.085;
      f.z = p[2];
      /* First it hangs and swings, then it tips over and shows what is painted underneath. */
      const show = f.t > 0.42;
      const want = [
        show ? -1.92 : clamp(-v[2] * 0.4, -0.6, 0.6),
        clamp(v[0] * 0.4, -0.6, 0.6) + (show ? 0 : 0.34),
      ];
      const face = show ? 0 : f.turn;
      f.turn += Math.atan2(Math.sin(face - f.turn), Math.cos(face - f.turn)) * 7 * STEP;
      for (const k of [0, 1]) {
        f.tilt[k] += ((want[k] - f.lean[k]) * 95 - f.tilt[k] * 9.5) * STEP;
        f.lean[k] += f.tilt[k] * STEP;
      }
      if (Math.floor(f.t * 17) !== Math.floor((f.t - STEP) * 17) && f.t < 1.1)
        drops.push({
          p: [
            f.x + (noise(f.t * 9) - 0.5) * 0.14,
            f.y - HOOP[f.kind],
            f.z + (noise(f.t * 5) - 0.5) * 0.08,
          ],
          v: [v[0] * 0.5, 0, v[2] * 0.5],
          r: 0.0085,
        });
      if (f.t > 1.18) {
        f.state = "thrown";
        f.t = 0;
        const side = f.x > 0 ? 1 : -1;
        f.fly = [side * 1.5 - f.x * 0.4, 2.3, 0.9];
        f.tilt = [2, side * -5];
        held = null;
        dip = -1;
        wet = false;
        bend.v -= 0.8;
      }
      return;
    }
    f.fly[1] -= 5.2 * STEP;
    f.x += f.fly[0] * STEP;
    f.y += f.fly[1] * STEP;
    f.z += f.fly[2] * STEP;
    f.lean[0] += f.tilt[0] * STEP;
    f.lean[1] += f.tilt[1] * STEP;
    f.size = clamp(1 - (f.t - 0.3) / 0.4, 0, 1);
    if (f.t > 0.7) f.state = "away";
  };

  const step = () => {
    time += STEP;
    for (const f of floats) {
      if (f.state === "swim") {
        if (f.t < 0) {
          /* Coming up from below. */
          f.t = Math.min(0, f.t + STEP * 1.4);
          f.size = smooth(clamp(1 + f.t, 0, 1)) * 0.7 + 0.3;
          if (f.t === 0) f.size = 1;
        }
        swim(f);
      } else if (f.state === "away") {
        f.t += STEP;
        if (f.t > 1.3) replace(f);
      } else carry(f);
    }
    bump();
    fish();
    for (const d of drops) {
      d.v[1] -= 9.8 * STEP;
      for (const k of [0, 1, 2]) d.p[k] += d.v[k] * STEP;
      if (d.p[1] < 0 && Math.hypot(d.p[0], d.p[2]) < 0.98)
        water.push(d.p[0], d.p[2], -0.0032, 0.03);
    }
    drops = drops.filter((d) => d.p[1] > 0);
  };

  /* A pond that has been going round for a while already. */
  const settle = () => {
    for (let i = 0; i < 360; i++) {
      step();
      if (i % 2) water.step();
    }
  };
  settle();

  let half = false;
  return {
    water,
    floats,
    hook,
    aim,
    get drops() {
      return drops;
    },
    get time() {
      return time;
    },
    get busy() {
      return dip >= 0;
    },
    get tip(): Vec {
      return [hand.x, TIP - bend.y, hand.z];
    },
    /** Where the tip would be with nothing on the line. */
    get high() {
      return TIP + 0.03;
    },
    get length() {
      return length;
    },
    flow(v: number) {
      current = v;
    },
    drop() {
      if (dip >= 0) return false;
      dip = 0;
      news.dip();
      return true;
    },
    step() {
      step();
      half = !half;
      if (half) water.step();
    },
    again() {
      fill();
      water.rest();
      settle();
    },
  };
}
