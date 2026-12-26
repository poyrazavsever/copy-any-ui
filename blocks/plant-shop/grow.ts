/*
 * Growth rules. Every plant is a handful of leaves on ribs; a rib knows how it lies pressed on the
 * sheet and how it stands in the pot, and anything in between is a mix of the two. One unit is
 * about 20 centimetres, the soil is at y = 0.
 */

export type PlantId = "monstera" | "pothos" | "snake" | "fern" | "pilea" | "palm" | "lily" | "aloe";

type V3 = [number, number, number];

type Blade = {
  length: number;
  width: number;
  /** Half width of the left and right side at s, 0 to 1. */
  left: (s: number) => number;
  right: (s: number) => number;
  /** How far the veins run towards the tip, at s, in blade lengths. */
  slant: (s: number) => number;
  rows: number;
  /** Where the stalk meets the blade, in blade lengths from its base. */
  joint: number;
  fold: number;
  wave: number;
  /** What the shader paints: 1 leaf, 2 white hood, 3 spadix, 4 stalk. */
  paint: number;
};

type Leaf = {
  blade?: Blade;
  stalk: number;
  thick: number;
  /** Height on the stem. */
  at: number;
  /** Pressed: angle on the sheet and how it curves there. */
  flat: number;
  curve: number;
  layer: number;
  /** Standing: compass direction, climb, how hard it hangs, how far the blade nods. */
  way: number;
  climb: number;
  hang: number;
  nod: number;
  /** Turn of the blade around its own rib. */
  roll: number;
  /** How much the blade turns to the room when it stands. */
  face?: number;
  order: number;
  /** Smaller leaves along the stalk, as in a fern, a palm or a vine. */
  side?: {
    count: number;
    from: number;
    blade: Blade;
    stalk: number;
    angle: number;
    size: (t: number) => number;
    alternate?: boolean;
    droop: number;
  };
};

export type Pose = {
  /** 0 pressed on the sheet, 1 standing in the pot. */
  up: number;
  /** Which way the light is, -1 left to 1 right, times how far the plant gave in to it. */
  lean: number;
  /** A push from a breeze or a hand. */
  sway: number;
  /** Hanging from thirst, 0 to 1. */
  wilt?: number;
  /** Stretched by too little light, 0 to 1. */
  reach?: number;
};

/** Always the same "random" numbers, so that server, browser and pictures agree. */
const dice = (seed: number) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return (n - 1) / 2147483646;
  };
};

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Broad and round at the stalk, pointed at the tip. */
const heart = (s: number) =>
  Math.max(0, Math.sin(Math.PI * clamp(s * 0.965 + 0.035) ** 0.6)) ** (0.55 + 0.75 * s);
/** Like the heart, with a long tip. */
const drop = (s: number) => heart(s) * (1 - 0.45 * s ** 2.4);
const lance = (s: number) => Math.sin(Math.PI * s ** 0.82) ** 1.05;
const straight = () => 0;

const plain = (over: Partial<Blade>): Blade => ({
  length: 0.5,
  width: 0.2,
  left: lance,
  right: lance,
  slant: () => 0.14,
  rows: 18,
  joint: 0,
  fold: 0.25,
  wave: 0,
  paint: 1,
  ...over,
});

/** Slits between the veins of a grown monstera leaf. */
const slits = (count: number, deep: number, shift: number) => (s: number) => {
  const t = s * count + shift;
  const near = Math.abs(t - Math.round(t));
  const open = s > 0.13 && s < 0.9 ? deep * (1 - 0.35 * s) : 0;
  return heart(s) * (1 - open * (1 - ease(clamp((near - 0.012) / 0.085))));
};

const rules: Record<PlantId, () => Leaf[]> = {
  monstera() {
    const r = dice(41);
    const set: [number, number, number, number, number][] = [
      // flat angle, stalk, size, compass, climb
      [1.62, 1.16, 0.84, 1.35, 1.28],
      [2.18, 0.98, 0.78, 2.45, 1.06],
      [1.06, 0.95, 0.8, 0.62, 1.1],
      [2.72, 0.7, 0.66, 2.9, 0.72],
      [0.5, 0.72, 0.68, 0.18, 0.74],
      [1.9, 0.52, 0.52, 1.9, 0.62],
      [1.32, 0.42, 0.44, 1.05, 0.42],
    ];
    return set.map(([flat, stalk, size, way, climb], i) => {
      const count = size > 0.6 ? 7 : size > 0.5 ? 5 : 3;
      const deep = size > 0.6 ? 0.68 : size > 0.5 ? 0.5 : 0;
      return {
        blade: plain({
          length: size * 0.98,
          width: size * 0.55,
          left: slits(count, deep, 0.1 + r() * 0.3),
          right: slits(count, deep, 0.5 + r() * 0.3),
          slant: (s) => -0.42 + 0.8 * Math.min(1, s * 1.9) ** 0.75,
          rows: 84,
          fold: 0.2,
          wave: 0.02,
        }),
        stalk,
        thick: 0.028,
        at: 0,
        flat,
        curve: (r() - 0.5) * 0.35,
        layer: 7 - i,
        way,
        climb,
        hang: 0.12,
        nod: 1.15 + r() * 0.35,
        roll: (r() - 0.5) * 0.5,
        order: i,
      };
    });
  },
  pothos() {
    const r = dice(77);
    const leaf = plain({
      length: 0.4,
      width: 0.175,
      left: drop,
      right: drop,
      slant: (s) => -0.4 + 0.5 * Math.min(1, s * 2) ** 0.7,
      rows: 20,
      fold: 0.3,
    });
    const vine = (
      flat: number,
      curve: number,
      way: number,
      climb: number,
      length: number,
      hang: number,
      i: number,
    ): Leaf => ({
      stalk: length,
      thick: 0.024,
      at: 0,
      flat,
      curve,
      layer: i,
      way,
      climb,
      hang,
      nod: 0,
      roll: 0,
      order: i,
      side: {
        count: Math.round(length * 4.4),
        from: 0.14,
        blade: leaf,
        stalk: 0.14,
        angle: 0.95,
        size: (t) => 1.12 - 0.45 * t,
        alternate: true,
        droop: 0.9,
      },
    });
    const top: Leaf[] = [1.5, 0.5, 2.5, 1.1].map((way, i) => ({
      blade: { ...leaf, length: 0.46, width: 0.2 },
      stalk: 0.3 + r() * 0.2,
      thick: 0.022,
      at: 0,
      flat: [2.75, 0.4, 1.3, 1.83][i],
      curve: 0.2,
      layer: 5 + i,
      way,
      climb: 0.9 + r() * 0.3,
      hang: 0.5,
      nod: 0.9,
      roll: (r() - 0.5) * 0.6,
      order: 3 + i,
    }));
    return [
      vine(2.05, -1.15, 2.75, 0.85, 1.95, 3.1, 0),
      vine(1.02, 1.0, 0.35, 0.95, 1.7, 3.0, 1),
      vine(1.55, 0.3, 1.75, 0.9, 1.5, 3.4, 2),
      ...top,
    ];
  },
  snake() {
    const r = dice(19);
    const high = [1.95, 1.7, 1.62, 1.35, 1.28, 1.0, 0.74, 0.56];
    return high.map((length, i) => {
      const side = i % 2 ? 1 : -1;
      const out = 0.05 + i * 0.045;
      return {
        blade: plain({
          length,
          width: 0.115 - i * 0.004,
          left: (s) => (0.62 + 0.38 * Math.sin(Math.PI * clamp(s * 0.8 + 0.1))) * (1 - s ** 7),
          right: (s) => (0.62 + 0.38 * Math.sin(Math.PI * clamp(s * 0.8 + 0.1))) * (1 - s ** 7),
          slant: straight,
          rows: 34,
          fold: 0.45,
          wave: 0.012,
        }),
        stalk: 0.02,
        thick: 0.05,
        at: 0,
        flat: Math.PI / 2 - side * out * 1.7,
        curve: side * (r() * 0.16 - 0.04),
        layer: 8 - i,
        way: Math.PI / 2 - side * (0.5 + r() * 0.9),
        climb: 1.52 - out * 0.8,
        hang: -0.02,
        nod: 0,
        roll: side * (0.2 + r() * 0.5),
        order: i,
      };
    });
  },
  fern() {
    const r = dice(5);
    const count = 15;
    return Array.from({ length: count }, (_, i): Leaf => {
      const t = i / (count - 1);
      const mid = 1 - Math.abs(t - 0.5) * 2;
      const length = 1.1 + mid * 0.5 + (i % 2) * 0.22 + r() * 0.1;
      return {
        stalk: length,
        thick: 0.014,
        at: 0,
        flat: 0.3 + t * 2.54,
        curve: (t - 0.5) * 0.9,
        layer: (i * 5) % count,
        way: 0.05 + t * 3.05 + (i % 3) * 0.12 - 0.12,
        climb: i % 2 ? 1.32 : 0.92,
        hang: i % 2 ? 0.95 : 1.5,
        nod: 0,
        roll: 0,
        order: Math.abs(i - 7),
        side: {
          count: 30,
          from: 0.1,
          blade: plain({
            length: 0.24,
            width: 0.0225,
            left: (s) => 1 - s ** 4,
            right: (s) => 1 - s ** 4,
            slant: () => 0.1,
            rows: 4,
            fold: 0.1,
          }),
          stalk: 0,
          angle: 1.32,
          size: (u) => Math.sin(Math.PI * clamp(u * 0.86 + 0.1)) ** 0.7,
          droop: 0.35,
        },
      };
    });
  },
  pilea() {
    const r = dice(23);
    const disc = (s: number) => Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2));
    const trunk: Leaf = {
      stalk: 0.92,
      thick: 0.045,
      at: 0,
      flat: Math.PI / 2,
      curve: 0,
      layer: 0,
      way: Math.PI / 2,
      climb: Math.PI / 2,
      hang: 0,
      nod: 0,
      roll: 0,
      order: 0,
    };
    const leaves = Array.from({ length: 17 }, (_, i): Leaf => {
      const size = 0.25 + r() * 0.17 - (i > 13 ? 0.1 : 0);
      const at = 0.28 + (i / 17) * 0.62;
      const spread = (i * 2.39996) % (Math.PI * 2);
      const cos = Math.cos(spread);
      return {
        blade: plain({
          length: size,
          width: size * 0.48,
          left: disc,
          right: disc,
          slant: () => 0.02,
          rows: 20,
          joint: 0.4,
          fold: -0.12,
        }),
        stalk: 0.46 + r() * 0.36 - i * 0.008,
        thick: 0.017,
        at,
        flat: Math.PI / 2 - cos * (1.75 - i * 0.055),
        curve: cos * 0.35,
        layer: 17 - i,
        way: Math.PI / 2 - cos * 1.75,
        climb: 0.15 + i * 0.055 + r() * 0.2,
        hang: 0.35,
        nod: 0.95 + r() * 0.35,
        roll: (r() - 0.5) * 0.4,
        face: 0.7,
        order: i * 0.5,
      };
    });
    return [trunk, ...leaves];
  },
  palm() {
    const r = dice(61);
    const set = [1.55, 2.02, 1.06, 2.42, 0.68, 1.82, 1.3];
    return set.map((flat, i): Leaf => {
      const out = flat - Math.PI / 2;
      return {
        stalk: 1.72 - i * 0.12,
        thick: 0.019,
        at: 0,
        flat,
        curve: out * 0.55,
        layer: 7 - i,
        way: Math.PI / 2 + out * 1.4 + (i ? 0 : 0.35),
        climb: 1.42 - Math.abs(out) * 0.32,
        hang: 0.5 + Math.abs(out) * 0.35,
        nod: 0,
        roll: 0,
        order: i,
        side: {
          count: 13,
          from: 0.4,
          blade: plain({ length: 0.52, width: 0.04, slant: () => 0.05, rows: 8, fold: 0.5 }),
          stalk: 0,
          angle: 0.86 + r() * 0.08,
          size: (t) => 0.62 + 0.38 * Math.sin(Math.PI * clamp(t * 0.85 + 0.12)),
          droop: 0.75,
        },
      };
    });
  },
  lily() {
    const r = dice(88);
    const leaves = Array.from({ length: 13 }, (_, i): Leaf => {
      const t = ((i * 5) % 13) / 12;
      const size = 0.66 + r() * 0.24;
      return {
        blade: plain({
          length: size,
          width: size * 0.19,
          slant: () => 0.2,
          rows: 24,
          fold: 0.3,
          wave: 0.005,
        }),
        stalk: 0.36 + Math.sin(Math.PI * t) * 0.34 + r() * 0.12,
        thick: 0.02,
        at: 0,
        flat: 0.45 + t * 2.24,
        curve: (t - 0.5) * 0.5,
        layer: i,
        way: 0.05 + t * 3.05,
        climb: 0.82 + Math.sin(Math.PI * t) * 0.42,
        hang: 0.5,
        nod: 0.45,
        roll: (r() - 0.5) * 0.5,
        face: 0.75,
        order: i * 0.6,
      };
    });
    const flowers = [
      [1.75, 1.62, 1.95],
      [1.28, 1.38, 1.0],
      [2.1, 1.12, 2.5],
    ].flatMap(([flat, stalk, way], i): Leaf[] => {
      const base = {
        stalk,
        thick: 0.017,
        at: 0,
        flat,
        curve: 0.12,
        way,
        climb: 1.42 - i * 0.06,
        hang: 0.03,
        order: 8 + i,
      };
      return [
        {
          ...base,
          blade: plain({
            length: 0.46 - i * 0.05,
            width: 0.135 - i * 0.015,
            slant: () => 0.12,
            rows: 22,
            fold: 0.55,
            paint: 2,
          }),
          layer: 15 + i * 2,
          nod: -0.2,
          roll: 0.2,
        },
        {
          ...base,
          blade: plain({
            length: 0.19,
            width: 0.024,
            left: (s) => (1 - s ** 6) * 0.95,
            right: (s) => (1 - s ** 6) * 0.95,
            slant: straight,
            rows: 8,
            fold: -0.9,
            paint: 3,
          }),
          layer: 16.6 + i * 2,
          nod: 0.12,
          roll: 0,
        },
      ];
    });
    return [...leaves, ...flowers];
  },
  aloe() {
    const r = dice(12);
    return Array.from({ length: 15 }, (_, i): Leaf => {
      const t = ((i * 4) % 15) / 14;
      const mid = Math.sin(Math.PI * t);
      const inner = i > 9;
      const tooth = (s: number) =>
        (1 - s) ** 0.72 * (0.94 + 0.12 * Math.abs(Math.sin(s * 34)) ** 6);
      return {
        blade: plain({
          length: (inner ? 1.3 : 1.42) + r() * 0.3,
          width: inner ? 0.12 : 0.155,
          left: tooth,
          right: tooth,
          slant: straight,
          rows: 46,
          fold: 0.85,
        }),
        stalk: 0.02,
        thick: 0.08,
        at: 0,
        flat: 0.42 + t * 2.3,
        curve: (t - 0.5) * -0.7,
        layer: i,
        way: 0.05 + t * 3.05,
        climb: 0.55 + mid * 0.45 + (inner ? 0.3 : 0),
        hang: -0.42 + r() * 0.12,
        nod: 0,
        roll: 0,
        order: i * 0.5,
      };
    });
  },
};

const plants = new Map<PlantId, Leaf[]>();
const leavesOf = (id: PlantId) => {
  let all = plants.get(id);
  if (!all) {
    all = rules[id]();
    plants.set(id, all);
  }
  return all;
};

/** x y z, normal, s and side, paint, own number, how far it stands up. */
export const STRIDE = 11;
const store = new Float32Array(STRIDE * 130000);

const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const mix = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
/** The part of a that stands square on t. */
const square = (a: V3, t: V3): V3 => {
  const d = a[0] * t[0] + a[1] * t[1] + a[2] * t[2];
  return norm([a[0] - d * t[0], a[1] - d * t[1], a[2] - d * t[2]]);
};
const turn = (a: V3, b: V3, by: number): [V3, V3] => {
  const [c, s] = [Math.cos(by), Math.sin(by)];
  return [
    [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s],
    [b[0] * c - a[0] * s, b[1] * c - a[1] * s, b[2] * c - a[2] * s],
  ];
};

const FULL = [-1, -0.62, -0.28, 0, 0.28, 0.62, 1];
const FEW = [-1, 0, 1];
let row: number[][] = [];
let before: number[][] = [];

let n = 0;
const vertex = (v: number[]) => {
  store.set(v, n * STRIDE);
  n++;
};
const strip = (first: boolean) => {
  if (!first)
    for (let k = 0; k + 1 < row.length; k++) {
      vertex(before[k]);
      vertex(before[k + 1]);
      vertex(row[k + 1]);
      vertex(before[k]);
      vertex(row[k + 1]);
      vertex(row[k]);
    }
  before = row;
  row = [];
};

type Frame = { p: V3; t: V3; n: V3 };

function drawBlade(blade: Blade, from: Frame, up: number, hang: number, size: number, id: number) {
  const long = blade.length * size;
  const cols = blade.rows < 10 ? FEW : FULL;
  const step = long / blade.rows;
  let { p, t, n: face } = from;
  p = [
    p[0] - t[0] * long * blade.joint,
    p[1] - t[1] * long * blade.joint,
    p[2] - t[2] * long * blade.joint,
  ];
  for (let i = 0; i <= blade.rows; i++) {
    const s = i / blade.rows;
    const side = cross(face, t);
    const slant = blade.slant(s) * long;
    cols.forEach((v, k) => {
      const wide = (v < 0 ? blade.left(s) : blade.right(s)) * blade.width * size;
      const a = Math.abs(v);
      const lift =
        (blade.fold * wide * (blade.fold < 0 ? a * a : a ** 1.4) +
          blade.wave * a * a * Math.sin(s * 19 + id * 2.1 + (v > 0 ? 2 : 0))) *
        up;
      const out = v * wide;
      // Veins run forward, but never past the tip; at the stalk they turn back into two lobes.
      const run = slant * (wide / (blade.width * size || 1));
      const along = run < 0 ? run * a ** 1.5 : Math.min(run, (1 - s) * long * 0.8) * a;
      const tilt = -Math.sign(v) * blade.fold * 1.1 * a ** 0.4 * up;
      const q = norm([
        face[0] + side[0] * tilt,
        face[1] + side[1] * tilt,
        face[2] + side[2] * tilt,
      ]);
      row[k] = [
        p[0] + side[0] * out + t[0] * along + face[0] * lift,
        p[1] + side[1] * out + t[1] * along + face[1] * lift,
        p[2] + side[2] * out + t[2] * along + face[2] * lift,
        q[0],
        q[1],
        q[2],
        s,
        v,
        blade.paint,
        id,
        up,
      ];
    });
    strip(i === 0);
    p = [p[0] + t[0] * step, p[1] + t[1] * step, p[2] + t[2] * step];
    t = norm([t[0], t[1] - hang * step * up, t[2]]);
    face = square(face, t);
  }
}

/** Writes the whole plant into one list of triangles and says how many corners it has. */
export function grow(plant: PlantId, pose: Pose) {
  n = 0;
  straps(plant, pose.up);
  const leaves = leavesOf(plant);
  const last = Math.max(...leaves.map((l) => l.order)) || 1;
  const wilt = pose.wilt ?? 0;
  const reach = pose.reach ?? 0;
  leaves.forEach((leaf, id) => {
    // The outer leaves come off the sheet first, the last ones a moment later.
    const late = (leaf.order / last) * 0.42;
    const up = ease(clamp((pose.up - late) / 0.58));
    const flatT: V3 = [Math.cos(leaf.flat), Math.sin(leaf.flat), 0];
    const climb = leaf.climb * (1 - 0.36 * wilt) + reach * 0.18;
    const [cc, sc] = [Math.cos(climb), Math.sin(climb)];
    const hang = leaf.hang + wilt * 0.85;
    const stalk = leaf.stalk * (1 + reach * 0.42 + (plant === "monstera" ? 0.3 : 0) * up);
    const liveT = norm([
      Math.cos(leaf.way) * cc + pose.lean * 0.34 + pose.sway * 0.05,
      sc,
      Math.sin(leaf.way) * cc * 0.92,
    ]);
    const out: V3 = [-Math.cos(leaf.way) * sc, cc, -Math.sin(leaf.way) * sc];
    let t = norm(mix(flatT, liveT, up));
    let face = square(mix([0, 0, 1], square(out, liveT), up), t);
    const depth = leaf.layer * 0.006 * (1 - up);
    let p: V3 = [0, leaf.at, depth];
    const steps = leaf.side ? 40 : 14;
    const step = stalk / steps;
    const side = leaf.side;
    let next = 0;
    // The stalk is a ribbon that always shows its broad side, shaded round.
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const flank = norm(cross([0, 0, 1], t));
      const wide = leaf.thick * 0.5 * (side ? 1.15 - s * 0.75 : 1.2 - s * 0.35);
      FEW.forEach((v, k) => {
        const q = norm([flank[0] * v * 1.2, flank[1] * v * 1.2, flank[2] * v * 1.2 + 0.8]);
        row[k] = [
          p[0] + flank[0] * v * wide,
          p[1] + flank[1] * v * wide,
          p[2] + flank[2] * v * wide + 0.002,
          ...q,
          s,
          v,
          4,
          id,
          up,
        ];
      });
      strip(i === 0);
      if (side) {
        const at = (s - side.from) / (1 - side.from);
        while (next < side.count && at >= next / side.count) {
          const u = next / side.count;
          const across = cross(face, t);
          for (const hand of side.alternate ? [next % 2 ? 1 : -1] : [-1, 1]) {
            const angle = side.angle * (1 - 0.35 * u);
            const [c, z] = [Math.cos(angle), Math.sin(angle) * hand];
            let dir: V3 = [
              t[0] * c + across[0] * z,
              t[1] * c + across[1] * z,
              t[2] * c + across[2] * z,
            ];
            let look = face;
            if (up > 0) {
              // Standing, small leaves hang a little and turn their face to the room.
              dir = norm([dir[0], dir[1] - side.droop * 0.4 * up, dir[2] + 0.18 * up]);
              look = side.alternate
                ? norm([look[0], look[1] * (1 - up) + 0.35 * up, look[2] + 1.1 * up])
                : look;
            }
            look = square(look, dir);
            const start: V3 = [
              p[0] + dir[0] * side.stalk,
              p[1] + dir[1] * side.stalk,
              p[2] + dir[2] * side.stalk + (side.stalk ? 0.01 : 0) + u * 0.002,
            ];
            if (side.stalk) stem(p, start, leaf.thick * 0.36, id, up);
            const size = side.size(u);
            drawBlade(
              side.blade,
              { p: start, t: dir, n: look },
              up,
              side.droop,
              size,
              id * 7 + next * 2 + (hand > 0 ? 1 : 0),
            );
          }
          next++;
        }
      }
      if (i === steps) break;
      p = [p[0] + t[0] * step, p[1] + t[1] * step, p[2] + t[2] * step];
      const bend = leaf.curve * (step / stalk) * (1 - up);
      const [bt] = turn(t, cross(face, t), bend);
      const pull = pose.lean * 0.5 * step * up;
      t = norm([bt[0] + pull + pose.sway * 0.12 * step * up, bt[1] - hang * step * up, bt[2]]);
      face = square(face, t);
      if (side?.alternate && up > 0) {
        // A vine that has gone over the rim hangs straight down in front of the pot.
        if (p[1] < 0.05 && t[1] < 0)
          t = norm([t[0] * (1 - 0.05 * up), t[1], t[2] * (1 - 0.05 * up)]);
        face = square(face, t);
      }
    }
    if (!leaf.blade) return;
    let look = face;
    const nod = leaf.nod * up;
    if (nod) {
      // The blade nods at the end of its stalk, like a hand at the wrist.
      const [dt, df] = turn(t, face, -nod);
      t = norm(dt);
      look = df;
    }
    if (leaf.roll * up) look = turn(look, cross(look, t), leaf.roll * up)[0];
    t = norm([t[0] + pose.lean * 0.25 * up, t[1] + Math.abs(pose.lean) * 0.12 * up, t[2]]);
    look = square(
      [look[0] + pose.lean * 0.45 * up, look[1], look[2] + (leaf.face ?? 0.25) * up],
      t,
    );
    drawBlade(leaf.blade, { p, t, n: look }, up, hang + 0.25, 1 - reach * 0.24, id);
  });
  return { data: store.subarray(0, n * STRIDE), count: n };
}

function stem(a: V3, b: V3, wide: number, id: number, up: number) {
  const t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const flank = norm(cross([0, 0, 1], t));
  for (let i = 0; i < 2; i++) {
    const p = i ? b : a;
    FEW.forEach((v, k) => {
      const q = norm([flank[0] * v, flank[1] * v, 0.8]);
      row[k] = [
        p[0] + flank[0] * v * wide,
        p[1] + flank[1] * v * wide,
        p[2] + 0.003,
        ...q,
        i,
        v,
        4,
        id,
        up,
      ];
    });
    strip(i === 0);
  }
}

/** Which leaves are held down on the sheet, and how far along they are. */
const held: Record<PlantId, [leaf: number, along: number][]> = {
  monstera: [
    [0, 0.42],
    [3, 0.62],
    [4, 0.62],
  ],
  pothos: [
    [0, 0.13],
    [1, 0.13],
  ],
  snake: [[0, 0.55]],
  fern: [
    [7, 0.13],
    [3, 0.3],
  ],
  pilea: [[0, 0.24]],
  palm: [
    [0, 0.24],
    [3, 0.24],
    [4, 0.24],
  ],
  lily: [
    [13, 0.2],
    [6, 0.3],
  ],
  aloe: [[13, 0.3]],
};

/** The gummed strips of a herbarium. They let go first. */
function straps(plant: PlantId, up: number) {
  const hold = 1 - ease(clamp(up / 0.16));
  if (hold <= 0) return;
  const leaves = leavesOf(plant);
  for (const [k, along] of held[plant]) {
    const leaf = leaves[k];
    const long = leaf.stalk > 0.1 ? leaf.stalk : (leaf.blade?.length ?? 1);
    const angle = leaf.flat + leaf.curve * along * 0.5;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const [x, y] = [c * long * along, leaf.at + s * long * along];
    const wide = leaf.stalk > 0.1 ? 0.1 : 0.19;
    for (const [i, a] of [-0.022, 0.022].entries()) {
      for (const v of FEW)
        row[v + 1] = [
          x + c * a - s * v * wide * hold,
          y + s * a + c * v * wide * hold,
          0.11,
          ...[0, 0, 1],
          i,
          v,
          7,
          k,
          0,
        ];
      strip(i === 0);
    }
  }
}
