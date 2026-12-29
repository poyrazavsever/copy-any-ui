import type { LengthId, ShapeId } from "./studio";

/**
 * One nail, drawn from numbers so that shapes and lengths can blend into each other.
 * The fingertip is y = 0, the cuticle is y = bed, the free edge is y = -extra.
 */
export type NailForm = [
  extra: number,
  shoulder: number,
  tip: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
];

const EXTRA: Record<LengthId, number> = { short: 0.24, medium: 1.05, long: 2.05 };

export function nailForm(w: number, bed: number, shape: ShapeId, length: LengthId): NailForm {
  const e = EXTRA[length] * w + (shape === "almond" ? w * 0.3 : 0);
  if (shape === "square") {
    const r = w * 0.26;
    return [e, -e + r, w - r, w, -e + r * 0.45, w - r * 0.55, -e];
  }
  if (shape === "almond") {
    return [e, bed * 0.3, 0, w, -e * 0.42, w * 0.52, -e];
  }
  return [e, -e + w * 0.92, 0, w, -e + w * 0.36, w * 0.58, -e];
}

const n = (v: number) => Math.round(v * 100) / 100;

export function nailPath(w: number, bed: number, f: NailForm) {
  const [e, sy, t, ax, ay, bx, by] = f;
  const cy = bed - w * 0.7;
  const low = bed + w * 0.2;
  return [
    `M${n(-w)} ${n(cy)}`,
    `C${n(-w * 0.94)} ${n(low)} ${n(w * 0.94)} ${n(low)} ${n(w)} ${n(cy)}`,
    `L${n(w)} ${n(sy)}`,
    `C${n(ax)} ${n(ay)} ${n(bx)} ${n(by)} ${n(t)} ${n(-e)}`,
    `L${n(-t)} ${n(-e)}`,
    `C${n(-bx)} ${n(by)} ${n(-ax)} ${n(ay)} ${n(-w)} ${n(sy)}Z`,
  ].join("");
}

export const blend = (a: NailForm, b: NailForm, k: number) =>
  a.map((v, i) => v + (b[i] - v) * k) as NailForm;

/** Middle first, then one side, then the other: how a nail is really painted. */
export const STROKES = [0, -0.6, 0.6];

export function strokeEnds(w: number, bed: number, extra: number, stroke: number) {
  const x = STROKES[stroke] * w;
  return { x, from: bed + w * 0.45, to: -extra - w * 0.3 };
}

export type Finger = {
  id: string;
  x: number;
  y: number;
  turn: number;
  long: number;
  base: number;
  joint: number;
  top: number;
  nail: number;
  bed: number;
  creases: number[];
};

/** A left hand seen from above, little finger first. */
export const FINGERS: Finger[] = [
  {
    id: "little",
    x: 196,
    y: 540,
    turn: -17,
    long: 240,
    base: 37,
    joint: 34,
    top: 28,
    nail: 21,
    bed: 47,
    creases: [0.53],
  },
  {
    id: "ring",
    x: 279,
    y: 506,
    turn: -6.5,
    long: 312,
    base: 42,
    joint: 40,
    top: 33,
    nail: 26,
    bed: 57,
    creases: [0.53],
  },
  {
    id: "middle",
    x: 365,
    y: 494,
    turn: 1.5,
    long: 340,
    base: 43,
    joint: 41,
    top: 34,
    nail: 27,
    bed: 59,
    creases: [0.53],
  },
  {
    id: "index",
    x: 451,
    y: 508,
    turn: 10,
    long: 305,
    base: 42,
    joint: 40,
    top: 33,
    nail: 26,
    bed: 57,
    creases: [0.52],
  },
  {
    id: "thumb",
    x: 462,
    y: 700,
    turn: 39,
    long: 296,
    base: 52,
    joint: 46,
    top: 38,
    nail: 31,
    bed: 64,
    creases: [0.58],
  },
];

export function fingerPath({ long: l, base: b, joint: j, top: t }: Finger) {
  const side = (s: 1 | -1) => ({ b: b * s, j: j * s, t: t * s });
  const a = side(-1);
  const c = side(1);
  const round = -(l - t * 1.25);
  return [
    `M${a.b} 0`,
    `C${a.b} ${n(-l * 0.25)} ${a.j} ${n(-l * 0.35)} ${a.j} ${n(-l * 0.52)}`,
    `C${a.j} ${n(-l * 0.68)} ${a.t} ${n(-l * 0.76)} ${a.t} ${n(round)}`,
    `C${a.t} ${n(-l + t * 0.36)} ${n(a.t * 0.62)} ${-l} 0 ${-l}`,
    `C${n(c.t * 0.62)} ${-l} ${c.t} ${n(-l + t * 0.36)} ${c.t} ${n(round)}`,
    `C${c.t} ${n(-l * 0.76)} ${c.j} ${n(-l * 0.68)} ${c.j} ${n(-l * 0.52)}`,
    `C${c.j} ${n(-l * 0.35)} ${c.b} ${n(-l * 0.25)} ${c.b} 0Z`,
  ].join("");
}

/** A point given in nail coordinates, on the whole drawing. */
export function onHand(f: Finger, x: number, y: number) {
  const a = (f.turn * Math.PI) / 180;
  const v = y - f.long;
  return { x: f.x + x * Math.cos(a) - v * Math.sin(a), y: f.y + x * Math.sin(a) + v * Math.cos(a) };
}
