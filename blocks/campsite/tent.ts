/**
 * Three tents as small 3D models. A pose says how far the poles are up, how loose the cloth is and
 * how tight the guy lines are; `drawTent` turns pose, light and camera into flat shapes, back to front.
 * Nothing here touches the page, so the server draws the same picture as the browser.
 */
export type TentKind = "ridge" | "bell" | "tunnel";
export type V3 = [number, number, number];
export type RGB = [number, number, number];

export interface Pose {
  /** How far each pole or hoop is raised, front to back. 0 lies on the grass, 1 stands. */
  up: [number, number, number, number];
  /** 0 is drum tight, 1 is a heap. */
  slack: number;
  /** 0 has no guy lines out, 1 has them pulled tight. */
  guys: number;
  /** Bend of the poles while they are pushed up. */
  flex: number;
}

export interface Light {
  /** Points towards the sun. */
  sun: V3;
  sunColour: RGB;
  ambient: RGB;
  /** The lantern inside, 0 to 1. */
  lantern: number;
}

export interface Camera {
  yaw: number;
  pitch: number;
  scale: number;
}

export interface Shape {
  d: string;
  fill: string;
  stroke: string;
  width: number;
}

export interface TentDrawing {
  shapes: Shape[];
  shadow: string;
}

export const PITCHED: Pose = { up: [1, 1, 1, 1], slack: 0, guys: 1, flex: 0 };
export const PACKED: Pose = { up: [0.03, 0.03, 0.03, 0.03], slack: 1, guys: 0, flex: 0 };

export const CLOTH: Record<TentKind, RGB> = {
  ridge: [236, 74, 46],
  bell: [240, 170, 44],
  tunnel: [18, 116, 128],
};

/** Sizes on screen are evened out: the bell tent is really almost twice as wide as the others. */
const FIT: Record<TentKind, number> = { ridge: 1.18, bell: 0.8, tunnel: 0.98 };
/** The bell tent shows its door more to the front. */
const TURN: Record<TentKind, number> = { ridge: 1, bell: 0.55, tunnel: 1.05 };
const DISTANCE = 15;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const r1 = (n: number) => Math.round(n * 10) / 10;

interface Quad {
  points: V3[];
  /** Edges of the quad that carry a seam, as index of their first point. */
  seams?: number[];
  tone?: number;
  /** Drawn after the doorway: the front of the tent. */
  front?: boolean;
  /** Drawn before everything else. */
  far?: boolean;
}

interface Model {
  quads: Quad[];
  /** The doorway: what you see of the inside. */
  door: V3[];
  poles: V3[][];
  guys: { from: V3; peg: V3; far?: boolean }[];
}

type Surface = (u: number, v: number) => V3;

function patch(f: Surface, nu: number, nv: number, seamEvery = 0, tone = 1, front = false): Quad[] {
  const quads: Quad[] = [];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const u0 = i / nu;
      const u1 = (i + 1) / nu;
      const v0 = j / nv;
      const v1 = (j + 1) / nv;
      const seams = seamEvery && i % seamEvery === 0 ? [3] : undefined;
      quads.push({ points: [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)], seams, tone, front });
    }
  }
  return quads;
}

const lift = (p: V3): V3 => [p[0], Math.max(0.03, p[1]), p[2]];

function ridge(p: Pose, fine: boolean): Model {
  const W = 1.42;
  const H = 1.86;
  const L = 1.75;
  const [f, , b] = p.up;
  const top = (t: number): V3 => {
    const raise = lerp(f, b, t);
    const sag = Math.sin(Math.PI * t) * (0.07 + 0.5 * p.slack * raise);
    return [p.flex * 0.12 * (1 - t), H * raise - sag, lerp(L + 0.2, -L - 0.1, t)];
  };
  const side =
    (s: number): Surface =>
    (t, v) => {
      const hem: V3 = [
        s * (W + 0.12 * p.slack),
        0.05 + 0.1 * Math.abs(Math.sin(3 * Math.PI * t)),
        lerp(L, -L, t),
      ];
      const q = mix3(top(t), hem, v);
      const belly = Math.sin(Math.PI * v);
      const pull = Math.exp(-(((t - 0.5) / 0.2) ** 2) - ((v - 0.6) / 0.24) ** 2) * 0.13 * p.guys;
      const fold = p.slack * 0.13 * Math.sin(t * 13 + v * 5 + s) * belly;
      const still = 0.012 * Math.sin(t * 26 + v * 3) * belly;
      const sag = belly * (0.1 + 0.26 * p.slack * lerp(f, b, t));
      return lift([
        q[0] + s * (pull - sag * 0.55 + fold),
        q[1] - sag * 0.75 + pull * 0.4 + fold + still,
        q[2],
      ]);
    };
  const apex: V3 = [p.flex * 0.12, H * f - 0.04, L + 0.06];
  const flap =
    (s: number): Surface =>
    (u, v) => {
      const outer = mix3(apex, [s * W * 0.985, 0.05, L], v);
      const tie = v < 0.62 ? (v / 0.62) ** 1.5 * 0.4 : 0.4 + (v - 0.62) * 0.34;
      const inner: V3 = [
        s * W * tie + p.flex * 0.1,
        lerp(apex[1], 0.05, v),
        L + 0.03 + 0.1 * Math.sin(Math.PI * v),
      ];
      const q = mix3(outer, inner, u);
      return lift([q[0], q[1], q[2] + 0.05 * Math.sin(u * 9) * v * (1 + p.slack)]);
    };
  return {
    quads: [
      ...patch(side(-1), 6, 4).map((quad) => ({ ...quad, far: true })),
      ...(fine ? patch(side(1), 18, 9, 6) : patch(side(1), 6, 4, 2)),
      ...patch(flap(-1), fine ? 5 : 2, fine ? 7 : 3, 0, 0.95, true),
      ...patch(flap(1), fine ? 5 : 2, fine ? 7 : 3, 0, 0.95, true),
    ],
    door: [apex, [-W * 0.95, 0.03, L], [W * 0.95, 0.03, L]],
    poles: [
      [
        [0, H * f + 0.12 * f, L + 0.2],
        [0, 0.02, L + 0.2],
      ],
    ],
    guys: [
      { from: top(0), peg: [0.1, 0, L + 2.1] },
      { from: side(1)(0.5, 0.6), peg: [W + 1.2, 0, 0] },
      { from: side(1)(0.02, 0.98), peg: [W + 0.5, 0, L + 0.5] },
      { from: side(1)(0.98, 0.98), peg: [W + 0.5, 0, -L - 0.5] },
      { from: side(-1)(0.02, 0.98), peg: [-W - 0.55, 0, L + 0.5] },
      { from: side(-1)(0.5, 0.6), peg: [-W - 1.2, 0, 0], far: true },
    ],
  };
}

const BELL_SIDES = 14;

function bell(p: Pose, fine: boolean): Model {
  const R = 2.3;
  const H = 3.05;
  const [f, , b] = p.up;
  const wall = 0.72 * Math.max(0, b);
  const apex: V3 = [p.flex * 0.5, 0.05 + (H - 0.05) * f, 0];
  // Half a panel of turn puts one whole panel, the door, square to the front.
  const at = (u: number) => (u - 0.5 / BELL_SIDES) * Math.PI * 2;
  const rib = (u: number) => Math.abs(Math.sin(u * BELL_SIDES * Math.PI));
  const roof: Surface = (u, v) => {
    const a = at(u);
    const r = R * (1 + 0.1 * p.slack) * (1 - 0.018 * rib(u));
    const eave: V3 = [Math.sin(a) * r, wall, Math.cos(a) * r];
    const q = mix3(apex, eave, v);
    const belly = Math.sin(Math.PI * v ** 0.9);
    const sag = belly * (0.13 + 0.05 * rib(u) + p.slack * (0.55 + 0.16 * Math.sin(a * 5)) * f);
    return lift([q[0], q[1] - sag, q[2]]);
  };
  const skirt: Surface = (u, v) => {
    const a = at(u);
    const r = R * (1 + 0.1 * p.slack) * (1 + 0.02 * v - 0.018 * rib(u));
    return lift([Math.sin(a) * r, wall * (1 - v), Math.cos(a) * r]);
  };
  const front = (x: number, k: number): V3 => {
    const u = (0.5 + x) / BELL_SIDES;
    const q = k < 1 ? roof(u, k) : skirt(u, k - 1);
    return [q[0], q[1], q[2] + 0.02];
  };
  const door: V3[] = [front(0, 0.42)];
  for (const k of [0.6, 0.8, 1, 1.5, 2]) door.push(front(0.06 + (k - 0.42) * 0.34, k));
  for (const k of [2, 1.5, 1, 0.8, 0.6]) door.push(front(-0.06 - (k - 0.42) * 0.34, k));
  const guys: Model["guys"] = [];
  for (let i = 0; i < BELL_SIDES; i++) {
    const a = at(i / BELL_SIDES);
    guys.push({ from: roof(i / BELL_SIDES, 1), peg: [Math.sin(a) * 3.5, 0, Math.cos(a) * 3.5] });
  }
  return {
    quads: [
      ...patch(roof, BELL_SIDES * 2, fine ? 11 : 3, 2),
      ...patch(skirt, BELL_SIDES * 2, 1, 2, 0.95),
    ],
    door,
    poles: [
      [
        [apex[0], apex[1] + 0.16 * f, 0],
        [apex[0], apex[1] - 0.05, 0],
      ],
    ],
    guys,
  };
}

const HOOPS = [
  { z: 2.05, w: 1.28, h: 1.5 },
  { z: 0.75, w: 1.45, h: 1.75 },
  { z: -0.75, w: 1.36, h: 1.55 },
  { z: -2.1, w: 0.95, h: 0.85 },
];

function tunnel(p: Pose, fine: boolean): Model {
  const hoop = (i: number, a: number): V3 => {
    const { z, w, h } = HOOPS[i];
    const lean = Math.max(0.02, p.up[i]) * (Math.PI / 2);
    const high = h * (1 - 0.12 * p.flex) * Math.sin(a) ** 0.78;
    return [
      -w * (1 + 0.1 * p.flex) * Math.cos(a),
      high * Math.sin(lean),
      z - high * Math.cos(lean) * 0.9,
    ];
  };
  const span =
    (i: number): Surface =>
    (u, t) => {
      const a = u * Math.PI;
      const q = mix3(hoop(i, a), hoop(i + 1, a), t);
      const dip = Math.sin(Math.PI * t) * Math.sin(a) ** 0.6;
      const fold = p.slack * 0.1 * Math.sin(u * 17 + t * 6 + i);
      const k = 1 - dip * (0.075 + 0.3 * p.slack + fold);
      return lift([q[0] * lerp(1, k, 0.6), q[1] * k, q[2]]);
    };
  const inner = (a: number): V3 => {
    const q = hoop(0, a);
    return [q[0] * 0.66 - 0.1, q[1] * 0.8, q[2] + 0.03];
  };
  const cap: Surface = (u, v) => mix3(hoop(0, u * Math.PI), inner(u * Math.PI), v);
  const door: V3[] = [];
  for (let k = 0; k <= 12; k++) door.push(inner((k / 12) * Math.PI));
  const poles = HOOPS.map((_, i) => {
    const line: V3[] = [];
    for (let k = 0; k <= 14; k++) line.push(hoop(i, (k / 14) * Math.PI));
    return line;
  });
  const shoulder = (i: number, s: number) => hoop(i, Math.PI * (0.5 + 0.26 * s));
  return {
    quads: [
      ...patch(span(0), fine ? 18 : 10, fine ? 4 : 2),
      ...patch(span(1), fine ? 18 : 10, fine ? 4 : 2),
      ...patch(span(2), fine ? 18 : 10, fine ? 4 : 2),
      ...patch(cap, fine ? 18 : 10, 1, 0, 0.95, true),
    ],
    door,
    poles,
    guys: [
      { from: shoulder(0, -1), peg: [-2.3, 0, 3.3] },
      { from: shoulder(0, 1), peg: [2.1, 0, 3.4] },
      { from: shoulder(1, 1), peg: [2.9, 0, 0.9] },
      { from: shoulder(2, 1), peg: [2.7, 0, -1.1] },
      { from: hoop(3, Math.PI / 2), peg: [0.3, 0, -3.6] },
    ],
  };
}

const MODELS = { ridge, bell, tunnel };

const css = (c: RGB) =>
  `#${c
    .map((n) =>
      Math.max(0, Math.min(255, Math.round(n)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/** Convex outline of a set of points, for the shadow on the grass. */
function hull(points: [number, number][]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: [number, number][]) => {
    const out: [number, number][] = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

export function drawTent(
  kind: TentKind,
  pose: Pose,
  light: Light,
  camera: Camera,
  /** Fewer, larger pieces of cloth for a tent the size of a thumbnail. */
  fine = true,
): TentDrawing {
  const model = MODELS[kind](pose, fine);
  const base = CLOTH[kind];
  const size = camera.scale * FIT[kind];
  const yaw = camera.yaw * TURN[kind];
  const [cy, sy, cp, sp] = [
    Math.cos(yaw),
    Math.sin(yaw),
    Math.cos(camera.pitch),
    Math.sin(camera.pitch),
  ];
  const view = (q: V3): V3 => {
    const x = q[0] * cy + q[2] * sy;
    const z = q[2] * cy - q[0] * sy;
    const y = q[1] * cp - z * sp;
    const depth = z * cp + q[1] * sp;
    const k = (DISTANCE / (DISTANCE - depth)) * size;
    return [x * k, -y * k, depth];
  };
  const path = (points: V3[], close = true) =>
    `M${points.map((q) => `${r1(q[0])} ${r1(q[1])}`).join("L")}${close ? "Z" : ""}`;
  const eye: V3 = [-sy * cp, sp, cy * cp];
  const items: { z: number; shape: Shape; front?: boolean }[] = [];
  const seams: Shape[] = [];
  const lamp: V3 = [0, 0.75, 0.2];

  for (const quad of model.quads) {
    const [a, b, c, d] = quad.points;
    const e: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const f: V3 = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
    let n: V3 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const len = Math.hypot(...n) || 1;
    n = [n[0] / len, n[1] / len, n[2] / len];
    if (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] < 0) n = [-n[0], -n[1], -n[2]];
    const middle = mix3(mix3(a, c, 0.5), mix3(b, d, 0.5), 0.5);
    // Skip what the round tents hide behind themselves.
    if (kind === "bell" && n[0] * middle[0] + n[2] * middle[2] + Math.min(0, n[1]) < 0) continue;
    const facing = n[0] * light.sun[0] + n[1] * light.sun[1] + n[2] * light.sun[2];
    const direct = facing > 0 ? facing * 0.8 : -facing * 0.62;
    const away = Math.hypot(middle[0] - lamp[0], middle[1] - lamp[1], middle[2] - lamp[2]);
    const glow = (light.lantern * 1.55) / (1 + (away / 1.7) ** 2);
    const warm: RGB = [1.25, 0.98, 0.62];
    const colour = base.map((channel, i) => {
      const lit = light.ambient[i] * (0.72 + 0.28 * n[1]) + light.sunColour[i] * direct;
      return channel * lit * (quad.tone ?? 1) + (channel * 0.85 + 34) * glow * warm[i];
    }) as RGB;
    const seen = quad.points.map(view);
    const z = (seen[0][2] + seen[1][2] + seen[2][2] + seen[3][2]) / 4 - (quad.far ? 99 : 0);
    const fill = css(colour);
    items.push({ z, shape: { d: path(seen), fill, stroke: fill, width: 0.9 }, front: quad.front });
    const out = n[0] * middle[0] + n[2] * (middle[2] * 0.4) + n[1] * 0.6;
    if (quad.seams && out > 0) {
      const line = css([colour[0] * 0.8, colour[1] * 0.78, colour[2] * 0.8]);
      seams.push({ d: path([seen[3], seen[0]], false), fill: "none", stroke: line, width: 1.1 });
    }
  }

  const doorSeen = model.door.map(view);
  const dark: RGB = [
    base[0] * light.ambient[0] * 0.3 + light.lantern * 255,
    base[1] * light.ambient[1] * 0.3 + light.lantern * 214,
    base[2] * light.ambient[2] * 0.3 + light.lantern * 140,
  ];
  const hem = css(
    base.map(
      (n, i) => (n * 0.55 + 105) * Math.min(1, light.ambient[i] + 0.3 * light.lantern),
    ) as RGB,
  );
  const door: Shape = {
    d: path(doorSeen),
    fill: css(dark),
    stroke: hem,
    width: kind === "ridge" ? 0 : 2,
  };
  items.sort((a, b) => a.z - b.z);
  const shapes = items.filter((item) => !item.front).map((item) => item.shape);
  if (kind === "bell") shapes.push(...seams, door);
  else shapes.push(door, ...items.filter((item) => item.front).map((item) => item.shape), ...seams);

  const rope = css([236 * light.ambient[0], 240 * light.ambient[1], 226 * light.ambient[2]]);
  const metal = css([74 * light.ambient[0], 88 * light.ambient[1], 88 * light.ambient[2]]);
  for (const pole of model.poles) {
    const seen = pole.map(view);
    const front = kind !== "tunnel" ? seen : seen.filter((_, i) => i >= 4);
    shapes.push({
      d: path(front, false),
      fill: "none",
      stroke: metal,
      width: kind === "tunnel" ? 2.2 : 3.4,
    });
  }
  const back = view([0, 0, 0])[2];
  const ropes: Shape[] = [];
  for (const [i, guy] of model.guys.entries()) {
    // The lines go out one after the other and hang loose until they are pulled.
    const g = Math.max(0, Math.min(1.15, pose.guys * 1.6 - (i / model.guys.length) * 0.6));
    const out = Math.min(1, g * 1.5);
    const end = mix3(guy.from, guy.peg, out);
    const mid = mix3(guy.from, end, 0.5);
    const loose = Math.max(0, 1 - g) * 0.7;
    const [A, M, B] = [
      view(guy.from),
      view([mid[0], Math.max(0, mid[1] - loose), mid[2]]),
      view(end),
    ];
    const hidden = guy.far || (kind === "bell" && B[2] < back + 0.4);
    const d = `M${r1(A[0])} ${r1(A[1])}Q${r1(2 * M[0] - (A[0] + B[0]) / 2)} ${r1(2 * M[1] - (A[1] + B[1]) / 2)} ${r1(B[0])} ${r1(B[1])}`;
    const shape = { d, fill: "none", stroke: rope, width: out > 0.02 ? 1.3 : 0 };
    const peg = view([guy.peg[0], 0.13, guy.peg[2]]);
    const foot = view(guy.peg);
    const pin = {
      d: path([peg, foot], false),
      fill: "none",
      stroke: metal,
      width: out > 0.96 ? 3 : 0,
    };
    if (hidden) ropes.push(pin, shape);
    else shapes.push(pin, shape);
  }

  let shadow = "";
  if (light.sun[1] > 0.02) {
    const reach = Math.min(3.2, 1 / light.sun[1]);
    const flat = model.quads.flatMap((quad) =>
      quad.points.map((q) => {
        const s = view([q[0] - light.sun[0] * q[1] * reach, 0, q[2] - light.sun[2] * q[1] * reach]);
        return [s[0], s[1]] as [number, number];
      }),
    );
    shadow = path(hull(flat).map((q) => [q[0], q[1], 0]));
  }
  const all = [...ropes, ...shapes];
  // Lines keep their weight against the tent at any size.
  const weight = Math.max(0.3, Math.min(1, camera.scale / 80));
  if (weight < 1)
    for (const shape of all) shape.width = Math.round(shape.width * weight * 100) / 100;
  return { shapes: all, shadow };
}
