import { produce } from "./produce";
import type { Good } from "./shop";
import { WALL, wide } from "./willow";

/* What lies in the basket: balls that fall, push each other aside, roll and come to rest. */

export const DT = 1 / 120;
/** So many pieces fit at their full size. */
const ROOM = 13;
type Quat = [number, number, number, number];
export type Piece = {
  id: Good;
  key: number;
  p: [number, number, number];
  v: [number, number, number];
  turn: Quat;
  r: number;
  /** Below zero it is on its way out. */
  out: number;
  size: number;
  hit: boolean;
};

const noise = (n: number) => {
  const v = Math.sin(n * 78.233 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};
const spin = (q: Quat, w: [number, number, number], dt: number): Quat => {
  const [x, y, z, s] = q;
  const [a, b, c] = [w[0] * dt * 0.5, w[1] * dt * 0.5, w[2] * dt * 0.5];
  const n: Quat = [
    x + a * s + b * z - c * y,
    y + b * s + c * x - a * z,
    z + c * s + a * y - b * x,
    s - a * x - b * y - c * z,
  ];
  const l = Math.hypot(...n);
  return n.map((v) => v / l) as Quat;
};

export function makePile() {
  let pieces: Piece[] = [];
  let made = 0;
  let still = 0;
  /** Seconds since something was put in or taken out; a big heap must not tremble for ever. */
  let quiet = 0;
  /** With many pieces every piece gets a little smaller, so the heap stays in the basket. */
  let snug = 1;

  const add = (id: Good, wait = 0) => {
    const n = made++;
    const a = n * 2.4 + 0.6;
    const far = 0.12 + noise(n) * 0.3;
    pieces.push({
      id,
      key: n,
      p: [Math.cos(a) * far, 3.3 + wait * 1.1, Math.sin(a) * far * 0.8],
      v: [0, -1.6, 0],
      turn: spin(
        [0, 0, 0, 1],
        [noise(n + 7) * 9 - 4.5, noise(n + 3) * 9, noise(n + 5) * 7 - 3.5],
        0.25,
      ),
      r: produce[id].size * 0.93,
      out: 1,
      size: 1,
      hit: false,
    });
    still = 0;
  };

  const step = (thud: (weight: number) => void) => {
    let fast = 0;
    quiet += DT;
    const many = pieces.filter((b) => b.out > 0).length;
    snug += (Math.min(1, Math.cbrt(ROOM / Math.max(1, many))) - snug) * 5 * DT;
    for (const b of pieces) {
      b.r = produce[b.id].size * 0.93 * snug;
      b.size = snug;
      if (b.out <= 0) {
        /* Taken out again: up, over the edge and gone. */
        b.out -= DT;
        b.v[1] -= 5 * DT;
        b.size *= Math.max(0, Math.min(1, 1 - (-b.out - 0.34) / 0.3));
      } else b.v[1] -= 11 * DT;
      const drag = b.out <= 0 ? 1 : b.hit ? 0.988 : 0.9995;
      for (const k of [0, 1, 2]) {
        b.v[k] *= drag;
        b.p[k] += b.v[k] * DT;
      }
      const roll: [number, number, number] =
        b.hit || b.out <= 0 ? [b.v[2] / b.r, 0, -b.v[0] / b.r] : [1.6, 0.4, 0.9];
      b.turn = spin(b.turn, roll, DT);
    }
    pieces = pieces.filter((b) => b.size > 0);
    const live = pieces.filter((b) => b.out > 0);
    for (let round = 0; round < 4; round++) {
      for (let i = 0; i < live.length; i++)
        for (let j = i + 1; j < live.length; j++) {
          const [a, b] = [live[i], live[j]];
          const d = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]];
          const far = Math.hypot(d[0], d[1], d[2]) || 1e-3;
          const deep = a.r + b.r - far;
          if (deep <= 0) continue;
          const n = d.map((v) => v / far);
          const [ma, mb] = [a.r ** 3, b.r ** 3];
          const share = mb / (ma + mb);
          const speed = n.reduce((s, v, k) => s + v * (b.v[k] - a.v[k]), 0);
          const push = speed < 0 ? -speed * (1 + (speed < -1 ? 0.22 : 0)) : 0;
          for (const k of [0, 1, 2]) {
            a.p[k] -= n[k] * deep * share * 0.7;
            b.p[k] += n[k] * deep * (1 - share) * 0.7;
            a.v[k] -= n[k] * push * share;
            b.v[k] += n[k] * push * (1 - share);
          }
          if (round === 0 && speed < -1.4) thud(-speed);
          a.hit = b.hit = true;
        }
      for (const b of live) {
        const low = 0.07 + b.r * 0.94;
        if (b.p[1] < low) {
          if (b.v[1] < -1.2) thud(-b.v[1]);
          b.p[1] = low;
          b.v[1] = b.v[1] < -0.7 ? -b.v[1] * 0.24 : 0;
          b.v[0] *= 0.97;
          b.v[2] *= 0.97;
          b.hit = true;
        }
        const far = Math.hypot(b.p[0], b.p[2]);
        const wall = wide(Math.min(WALL, b.p[1])) - 0.085 - b.r;
        if (far > wall) {
          const [nx, nz] = [b.p[0] / far, b.p[2] / far];
          b.p[0] = nx * wall;
          b.p[2] = nz * wall;
          const out = b.v[0] * nx + b.v[2] * nz;
          if (out > 0) {
            b.v[0] -= out * 1.25 * nx;
            b.v[2] -= out * 1.25 * nz;
          }
        }
      }
    }
    for (const b of pieces) fast = Math.max(fast, Math.hypot(...b.v));
    still = fast < 0.09 ? still + DT : 0;
  };

  return {
    step,
    get pieces() {
      return pieces;
    },
    /** Nothing has moved for a while. */
    get calm() {
      return still > 0.35 || quiet > 7 || !pieces.length;
    },
    /** Makes the pile hold exactly these, newest out first. */
    match(want: { id: Good; count: number }[], calm: boolean) {
      let wait = 0;
      quiet = 0;
      for (const id of Object.keys(produce) as Good[]) {
        const have = pieces.filter((b) => b.id === id && b.out > 0);
        const n = want.find((w) => w.id === id)?.count ?? 0;
        for (let i = have.length; i < n; i++) add(id, wait++);
        for (const b of have.slice(n)) {
          b.out = 0;
          b.v = [b.p[0] * 1.2 + 0.7, 4.3, 0.9];
          if (calm) b.size = 0;
          still = 0;
        }
      }
      if (calm) pieces = pieces.filter((b) => b.size > 0);
    },
    settle() {
      for (let i = 0; i < 900 && !(i > 200 && still > 0.35); i++) step(() => {});
    },
  };
}
