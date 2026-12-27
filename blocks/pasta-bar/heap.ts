/*
 * What happens after the blade: pieces tumble on to the counter and lie on each other.
 * A piece is a handful of round lumps kept in shape (position based, after shape matching).
 */

import { type Shape, type ShapeId, shapes } from "./shapes";

export type Vec = [number, number, number];
export type Quat = [number, number, number, number];

export const turn = ([x, y, z, w]: Quat, [a, b, c]: Vec): Vec => {
  const [tx, ty, tz] = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)];
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
};

export const times = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

/** A point of the dough after it hangs down by `k`; the same sum as in the shader. */
export const bend = (k: number, [x, y, d]: Vec): Vec => {
  if (Math.abs(k) < 1e-3) return [x, y, d];
  const a = k * d;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [x, y * c - (1 - c) / k, s / k + y * s];
};

export type Piece = {
  id: ShapeId;
  /** How much of the full length was cut, 0 to 1. */
  part: number;
  k: number;
  tone: number;
  /** Middle of the piece in its own space and in the room. */
  rest: Vec;
  at: Vec;
  q: Quat;
  lumps: Float32Array;
  before: Float32Array;
  own: Float32Array;
  r: number;
  reach: number;
  leaving: boolean;
};

export type Walls = { left: number; right: number; back: number; front: number; round?: number };

export class Heap {
  pieces: Piece[] = [];
  /** Seconds since something last moved, and since the last piece came or went. */
  private still = 0;
  private age = 0;

  /** Nothing left to work out: the heap lies as it lies. */
  get asleep() {
    return !this.pieces.length || this.still > 0.25 || this.age > 5;
  }

  constructor(public walls: Walls) {}

  add(id: ShapeId, part: number, k: number, tone: number, hole: Vec, q: Quat, push: Vec) {
    const shape: Shape = shapes[id];
    const cut = shape.length * part;
    const local = shape.lumps.at.map(([x, y, z]) => bend(k, [x, y, z * part]));
    const rest = [0, 1, 2].map((c) => local.reduce((s, p) => s + p[c], 0) / local.length) as Vec;
    const own = new Float32Array(local.flatMap((p) => p.map((c, i) => c - rest[i])));
    const middle = turn(q, rest);
    const at = middle.map((c, i) => c + hole[i]) as Vec;
    const lumps = new Float32Array(own.length);
    const before = new Float32Array(own.length);
    for (let i = 0; i < own.length; i += 3) {
      const p = turn(q, [own[i], own[i + 1], own[i + 2]]);
      // A little spin, different for each: the end that was cut last is still slow.
      const spin = (own[i + 2] / (cut || 1)) * (0.6 + tone) * (cut < 0.3 ? 5 : 1);
      for (let c = 0; c < 3; c++) {
        lumps[i + c] = at[c] + p[c];
        before[i + c] =
          lumps[i + c] - (push[c] + (c === 1 ? -spin : spin * (tone - 0.5) * 3)) / 120;
      }
    }
    const reach =
      Math.max(...local.map((p) => Math.hypot(p[0] - rest[0], p[1] - rest[1], p[2] - rest[2]))) +
      shape.lumps.r;
    this.pieces.push({
      id,
      part,
      k,
      tone,
      rest,
      at,
      q: [...q],
      lumps,
      before,
      own,
      r: shape.lumps.r,
      reach,
      leaving: false,
    });
    this.still = this.age = 0;
  }

  /** Brush everything off the counter to the right. */
  sweep() {
    for (const p of this.pieces) p.leaving = true;
    if (this.pieces.length) this.still = this.age = 0;
  }

  /** One step of 1/120 second. */
  step() {
    const { walls, pieces } = this;
    let fastest = 0;
    for (const p of pieces) {
      const { lumps: a, before: b, r } = p;
      for (let i = 0; i < a.length; i += 3) {
        for (let c = 0; c < 3; c++) {
          const went = a[i + c] - b[i + c];
          // Slow lumps lose their speed sooner, so the heap stops creeping.
          const keep = Math.abs(went) < 0.0012 && !p.leaving ? 0.92 : 0.994;
          const v = Math.max(-0.07, Math.min(0.07, went * keep));
          b[i + c] = a[i + c];
          a[i + c] += v;
        }
        a[i + 1] -= 9.4 / 14400;
        if (p.leaving) a[i] += 0.0011 + p.tone * 0.0004;
        if (a[i + 1] < r) {
          a[i + 1] = r;
          const grip = p.leaving ? 0.02 : 0.32;
          b[i] += (a[i] - b[i]) * grip;
          b[i + 2] += (a[i + 2] - b[i + 2]) * grip;
          b[i + 1] = a[i + 1] + (a[i + 1] - b[i + 1]) * 0.2;
        }
        if (walls.round) {
          // A bowl: the floor climbs towards the rim.
          const far = Math.hypot(a[i], a[i + 2]);
          const floor = r + (far / walls.round) ** 3 * 0.5;
          if (a[i + 1] < floor) a[i + 1] = floor;
          const edge = walls.round - r;
          if (far > edge) {
            a[i] *= edge / far;
            a[i + 2] *= edge / far;
          }
        } else if (!p.leaving) {
          if (a[i] < walls.left + r) a[i] += (walls.left + r - a[i]) * 0.2;
          if (a[i] > walls.right - r) a[i] += (walls.right - r - a[i]) * 0.2;
        }
        if (!walls.round) {
          if (a[i + 2] < walls.back + r) a[i + 2] += (walls.back + r - a[i + 2]) * 0.3;
          if (a[i + 2] > walls.front - r) a[i + 2] += (walls.front - r - a[i + 2]) * 0.2;
        }
      }
    }
    for (let i = 0; i < pieces.length; i++)
      for (let j = i + 1; j < pieces.length; j++) this.part(pieces[i], pieces[j]);
    for (const p of pieces) fastest = Math.max(fastest, hold(p));
    this.pieces = pieces.filter((p) => !p.leaving || p.at[0] < walls.right + 2.4);
    this.still = fastest < 0.0005 ? this.still + 1 / 120 : 0;
    this.age += 1 / 120;
  }

  private part(p: Piece, q: Piece) {
    const reach = p.reach + q.reach;
    const [dx, dy, dz] = [p.at[0] - q.at[0], p.at[1] - q.at[1], p.at[2] - q.at[2]];
    if (dx * dx + dy * dy + dz * dz > reach * reach) return;
    const gap = p.r + q.r;
    const [a, b] = [p.lumps, q.lumps];
    for (let i = 0; i < a.length; i += 3)
      for (let j = 0; j < b.length; j += 3) {
        const x = a[i] - b[j];
        const y = a[i + 1] - b[j + 1];
        const z = a[i + 2] - b[j + 2];
        const d2 = x * x + y * y + z * z;
        if (d2 >= gap * gap || d2 < 1e-9) continue;
        const d = Math.sqrt(d2);
        const push = ((gap - d) / d) * 0.32;
        a[i] += x * push;
        a[i + 1] += y * push;
        a[i + 2] += z * push;
        b[j] -= x * push;
        b[j + 1] -= y * push;
        b[j + 2] -= z * push;
        // Fresh pasta sticks a little: neighbours share some of their speed.
        for (let c = 0; c < 3; c++) {
          const va = a[i + c] - p.before[i + c];
          const vb = b[j + c] - q.before[j + c];
          p.before[i + c] += (va - vb) * 0.08;
          q.before[j + c] -= (va - vb) * 0.08;
        }
      }
  }
}

/** Put the lumps of a piece back where its shape wants them. Returns how far the piece moved. */
function hold(p: Piece) {
  const { lumps: a, own } = p;
  const n = a.length / 3;
  const c: Vec = [0, 0, 0];
  for (let i = 0; i < a.length; i++) c[i % 3] += a[i] / n;
  // Columns of the covariance between the wanted and the found shape.
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < a.length; i += 3)
    for (let col = 0; col < 3; col++)
      for (let row = 0; row < 3; row++) m[col * 3 + row] += (a[i + row] - c[row]) * own[i + col];
  for (let round = 0; round < 3; round++) {
    const w: Vec = [0, 0, 0];
    let dot = 1e-9;
    for (let col = 0; col < 3; col++) {
      const r = turn(p.q, [col === 0 ? 1 : 0, col === 1 ? 1 : 0, col === 2 ? 1 : 0]);
      const [x, y, z] = [m[col * 3], m[col * 3 + 1], m[col * 3 + 2]];
      w[0] += r[1] * z - r[2] * y;
      w[1] += r[2] * x - r[0] * z;
      w[2] += r[0] * y - r[1] * x;
      dot += r[0] * x + r[1] * y + r[2] * z;
    }
    const f = 1 / Math.abs(dot);
    const angle = Math.hypot(...w) * f;
    if (angle < 1e-6) break;
    const s = Math.sin(Math.min(angle, 1) / 2) / (angle / f);
    const q = times([w[0] * s, w[1] * s, w[2] * s, Math.cos(Math.min(angle, 1) / 2)], p.q);
    const l = Math.hypot(...q);
    p.q = q.map((v) => v / l) as Quat;
  }
  const moved = Math.hypot(c[0] - p.at[0], c[1] - p.at[1], c[2] - p.at[2]);
  p.at = c;
  for (let i = 0; i < a.length; i += 3) {
    const v = turn(p.q, [own[i], own[i + 1], own[i + 2]]);
    for (let k = 0; k < 3; k++) a[i + k] = c[k] + v[k];
  }
  return moved;
}
