/*
 * Two jointed figures on rods. The rods lead: one holds the body, one the hand. The arm finds its
 * own bend (inverse kinematics), and everything that hangs loose follows late and swings out.
 */
import type { PartId } from "./parts";

export type Mat = [number, number, number, number, number, number];

export const times = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const at = (m: Mat, x: number, y: number): [number, number] => [
  m[0] * x + m[2] * y + m[4],
  m[1] * x + m[3] * y + m[5],
];
const joint = (x: number, y: number, deg: number, px: number, py: number): Mat => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, x - c * px + s * py, y - s * px - c * py];
};

export type Who = "heron" | "fox";

/** Where the rods want the puppet to be. Angles in degrees, lengths in units of the cloth. */
export interface Pose {
  x: number;
  y: number;
  /** Distance from the cloth: 0 touches it and is sharp, 1 is a soft big shadow. */
  z: number;
  lean: number;
  /** 1 looks at the other one, -1 looks away. In between the flat figure is turning. */
  face: number;
  neck: number;
  head: number;
  jaw: number;
  handX: number;
  handY: number;
}

export const rest: Record<Who, Pose> = {
  heron: {
    x: 0,
    y: 0,
    z: 0.04,
    lean: 0,
    face: 1,
    neck: 0,
    head: 0,
    jaw: 0,
    handX: 168,
    handY: 210,
  },
  fox: { x: 0, y: 0, z: 0.04, lean: 0, face: 1, neck: 0, head: 0, jaw: 0, handX: 176, handY: 186 },
};

const stiff: Record<keyof Pose, [number, number]> = {
  x: [38, 11],
  y: [70, 13],
  z: [26, 9],
  lean: [62, 10.5],
  face: [70, 14],
  neck: [84, 11],
  head: [120, 13],
  jaw: [900, 46],
  handX: [92, 12.5],
  handY: [92, 12.5],
};
const keys = Object.keys(stiff) as (keyof Pose)[];

interface Loose {
  a: number;
  v: number;
}

export interface Drawn {
  id: PartId;
  m: Mat;
  z: number;
}

export interface Rod {
  from: [number, number];
  to: [number, number];
  z: number;
}

export class Puppet {
  now: Pose;
  goal: Pose;
  private speed: Pose;
  /** Loose joints, from the inside out. */
  private loose: Record<string, Loose> = {};
  private before = { vx: 0, vl: 0 };

  constructor(
    readonly who: Who,
    readonly ground: { x: number; y: number },
    readonly side: 1 | -1,
    readonly size: number,
  ) {
    this.now = { ...rest[who] };
    this.goal = { ...rest[who] };
    this.speed = Object.fromEntries(keys.map((k) => [k, 0])) as unknown as Pose;
    for (const name of ["a", "b", "c", "crest", "ear", "legL", "legR"])
      this.loose[name] = { a: 0, v: 0 };
  }

  /** One step in time. True while something still moves. */
  step(dt: number) {
    let busy = false;
    for (const k of keys) {
      const [pull, drag] = stiff[k];
      this.speed[k] += ((this.goal[k] - this.now[k]) * pull - this.speed[k] * drag) * dt;
      this.now[k] += this.speed[k] * dt;
      const fine = k === "z" || k === "face" ? 0.002 : 0.08;
      if (Math.abs(this.goal[k] - this.now[k]) > fine || Math.abs(this.speed[k]) > fine * 8)
        busy = true;
    }
    // What hangs loose feels the push of the body and swings back like a small weight.
    const push = (this.speed.x - this.before.vx) / dt;
    const twist = (this.speed.lean - this.before.vl) / dt;
    this.before = { vx: this.speed.x, vl: this.speed.lean };
    const swing = (name: string, soft: number, drag: number, weight: number, led = 0) => {
      const j = this.loose[name];
      const kick = Math.max(-2600, Math.min(2600, push * 0.9 + twist * 2.4)) * weight;
      j.v += ((led - j.a) * soft - j.v * drag - kick) * dt;
      j.a = Math.max(-46, Math.min(46, j.a + j.v * dt));
      if (Math.abs(j.v) > 0.6 || Math.abs(led - j.a) > 0.15) busy = true;
    };
    const { a, b } = this.loose;
    swing("a", 60, 6, 0.32, -this.now.lean * 0.5);
    swing("b", 46, 4.8, 0.36, a.a * 0.7);
    swing("c", 36, 3.9, 0.4, b.a * 0.9);
    swing("crest", 90, 5, 0.5, -this.now.head * 0.7);
    swing("ear", 210, 8, 0.4, -this.now.head * 0.3);
    swing("legL", 50, 5, 0.18);
    swing("legR", 42, 4.4, 0.24);
    return busy;
  }

  /** Everything where it wants to be, at once. */
  settle() {
    this.now = { ...this.goal };
    this.speed = Object.fromEntries(keys.map((k) => [k, 0])) as unknown as Pose;
    for (const j of Object.values(this.loose)) {
      j.a = 0;
      j.v = 0;
    }
  }

  /** How far a lantern on the hand swings, in radians. */
  sway(time: number) {
    return (this.loose.b.a * -0.9 * Math.PI) / 180 + Math.sin(time * 1.4) * 0.03;
  }

  /** Every piece with its place, from the back to the front, and the two rods. */
  draw(): { parts: Drawn[]; rods: Rod[] } {
    const { x, y, z, lean, face, neck, head, jaw, handX, handY } = this.now;
    const grown = this.size * (1 + z * 0.16);
    const flip = (Math.abs(face) < 0.06 ? 0.06 * Math.sign(face || 1) : face) * this.side * grown;
    const parts: Drawn[] = [];
    const put = (id: PartId, m: Mat, more = 0) => {
      parts.push({ id, m, z: Math.max(0, z + more) });
      return m;
    };
    const root: Mat = [flip, 0, 0, grown, this.ground.x + x * this.side, this.ground.y + y];
    const l = this.loose;
    const rods: Rod[] = [];

    if (this.who === "heron") {
      const body = times(root, joint(0, -212, lean, 118, 196));
      const hip = at(joint(0, -212, lean, 118, 196), 118, 196);
      const leg = (dx: number, swing: number) => {
        const thigh = times(
          root,
          joint(hip[0] + dx, hip[1], 12 + swing * 0.5 - lean * 0.35, 20, 14),
        );
        put("heronThigh", thigh);
        put("heronShin", times(thigh, joint(19, 104, -13 + lean * 0.35 + swing * 0.4, 21, 12)));
      };
      leg(-24, l.legL.a * 0.35);
      put("heronBody", body);
      leg(18, l.legR.a * 0.35);
      const low = times(body, joint(146, 34, 24 + neck - lean * 0.5, 27, 122));
      put("heronNeckLow", low);
      const high = times(low, joint(27, 14, -52 - neck * 1.5 - lean * 0.2, 23, 106));
      put("heronNeckHigh", high);
      const skull = times(high, joint(23, 14, 30 + head + neck * 0.5 - lean * 0.2, 54, 104));
      put("heronCrest", times(skull, joint(38, 78, -8 + l.crest.a, 120, 22)));
      put("heronJaw", times(skull, joint(88, 92, 1 + jaw, 12, 12)));
      put("heronHead", skull);
      this.arm(body, root, [100, 78], [handX, -212 - handY + 210], 100, 0, {
        upper: "heronArm",
        lower: "heronHand",
        put,
        rods,
        z,
        tip: [46, 130],
      });
      rods.push({ from: at(body, 70, 180), to: [at(body, 70, 180)[0] - this.side * 60, 960], z });
    } else {
      const spot = joint(0, -112, lean, 112, 236);
      const body = times(root, spot);
      const tail = times(body, joint(62, 214, 16 + l.a.a * 0.6, 118, 45));
      const mid = times(tail, joint(18, 43, 20 + l.b.a * 0.7, 108, 44));
      put("foxTailC", times(mid, joint(18, 45, 16 + l.c.a * 0.8, 130, 42)));
      put("foxTailB", mid);
      put("foxTailA", tail);
      put("foxLeg", times(root, joint(-26, -118, l.legL.a * 0.3 - lean * 0.1, 27, 14)));
      put("foxLeg", times(root, joint(28, -118, l.legR.a * 0.3 - lean * 0.1, 27, 14)));
      put("foxBody", body);
      const skull = times(body, joint(110, 26, head + neck * 0.6 - lean * 0.6, 92, 148));
      put("foxEar", times(skull, joint(62, 46, -22 + l.ear.a * 0.7, 35, 90)));
      put("foxJaw", times(skull, joint(120, 114, -6 + jaw, 14, 16)));
      put("foxHead", skull);
      put("foxEar", times(skull, joint(100, 40, 4 + l.ear.a, 35, 90)));
      this.arm(body, root, [98, 82], [handX, -112 - handY + 60], 82, 0, {
        upper: "foxArm",
        lower: "foxHand",
        put,
        rods,
        z,
        tip: [30, 112],
      });
      rods.push({ from: at(body, 90, 210), to: [at(body, 90, 210)[0] - this.side * 60, 960], z });
    }
    return { parts, rods };
  }

  /** Two bones reach for a point: the law of cosines gives the elbow. */
  private arm(
    body: Mat,
    root: Mat,
    shoulder: [number, number],
    hand: [number, number],
    upper: number,
    bend: number,
    to: {
      upper: PartId;
      lower: PartId;
      put: (id: PartId, m: Mat, more?: number) => Mat;
      rods: Rod[];
      z: number;
      tip: [number, number];
    },
  ) {
    const det = body[0] * body[3] - body[1] * body[2] || 1e-6;
    const [wx, wy] = at(root, hand[0], hand[1]);
    const dx = wx - body[4];
    const dy = wy - body[5];
    const tx = (body[3] * dx - body[2] * dy) / det - shoulder[0];
    const ty = (-body[1] * dx + body[0] * dy) / det - shoulder[1];
    const lower = to.tip[1] - 16;
    const far = Math.max(
      Math.abs(upper - lower) + 6,
      Math.min(upper + lower - 3, Math.hypot(tx, ty)),
    );
    const aim = Math.atan2(ty, tx);
    const inner = Math.acos((upper ** 2 + far ** 2 - lower ** 2) / (2 * upper * far));
    const elbow = Math.acos((upper ** 2 + lower ** 2 - far ** 2) / (2 * upper * lower));
    const first = ((aim + inner) * 180) / Math.PI - 90 + bend;
    const second = (elbow * 180) / Math.PI - 180;
    const a = to.put(to.upper, times(body, joint(shoulder[0], shoulder[1], first, 30, 18)), 0.01);
    const b = to.put(to.lower, times(a, joint(30, 18 + upper, second, to.tip[0], 16)), 0.02);
    const grip = at(b, to.tip[0], to.tip[1]);
    to.rods.push({ from: grip, to: [grip[0] + this.side * 90, 980], z: to.z });
  }
}
