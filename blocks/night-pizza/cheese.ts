/**
 * Melted cheese between a slice that is being pulled out and the two slices beside it.
 * All numbers are in the frame of the slice: tip at 0,0, pulled towards minus y.
 */

/** How far the chosen slice already stands out before the pull. */
export const LIFTED = 44;

type Strand = {
  /** Which side of the slice: -1 left, 1 right, 0 the tip. */
  side: -1 | 0 | 1;
  /** Distance from the middle of the pie, on the neighbour and on the slice. */
  from: number;
  to: number;
  width: number;
  /** How far the slice travels before this strand lets go. */
  snap: number;
};

const STRANDS: Strand[] = [
  { side: 0, from: 4, to: 52, width: 40, snap: 262 },
  { side: -1, from: 128, to: 100, width: 74, snap: 214 },
  { side: 1, from: 176, to: 130, width: 104, snap: 250 },
  { side: -1, from: 262, to: 210, width: 112, snap: 244 },
  { side: 1, from: 318, to: 268, width: 84, snap: 200 },
  { side: -1, from: 356, to: 316, width: 44, snap: 176 },
];

const SIN = Math.sin(Math.PI / 8);
const COS = Math.cos(Math.PI / 8);
const n = (v: number) => v.toFixed(1);

/** The outline of all strands when the slice has moved `pulled` units, `turn` is its angle in radians. */
export function cheesePath(pulled: number, turn: number) {
  if (pulled < 2) return "";
  let d = "";
  for (const { side, from, to, width, snap } of STRANDS) {
    const ax = side * (from * SIN + 11);
    const ay = -from * COS;
    const bx = side * (to * SIN - 8);
    const by = -to * COS - pulled - LIFTED;
    // Both ends lie flat along the cut, so the cheese grows out of it.
    const ex = side ? side * SIN : 1;
    const ey = side ? -COS : 0;
    const w = (width / 2) * Math.min(1, pulled / 24);
    const end = (x: number, y: number, k: number) => `${n(x + ex * k)} ${n(y + ey * k)}`;

    if (pulled < snap) {
      const p = pulled / snap;
      const neck = w * (1 - p) ** 1.7 + 3;
      // The strand hangs towards the bottom of the screen, whichever way the slice points.
      const sag = 30 * p * (1 - p * 0.7);
      const mx = (ax + bx) / 2 + Math.sin(turn) * sag;
      const my = (ay + by) / 2 + Math.cos(turn) * sag;
      const px = ax + (mx - ax) * 0.62;
      const py = ay + (my - ay) * 0.62;
      const qx = bx + (mx - bx) * 0.62;
      const qy = by + (my - by) * 0.62;
      d +=
        `M${end(ax, ay, w)}C${end(px, py, neck)} ${end(qx, qy, neck)} ${end(bx, by, w)}` +
        `L${end(bx, by, -w)}C${end(qx, qy, -neck)} ${end(px, py, -neck)} ${end(ax, ay, -w)}Z`;
    } else {
      // Let go: both ends spring back into the cheese they came from.
      const left = 1 - Math.min(1, (pulled - snap) / 110);
      if (left <= 0) continue;
      const tail = 0.46 * left * left;
      const e = w * left;
      const dx = (bx - ax) * tail;
      const dy = (by - ay) * tail;
      for (const [x, y, k] of [
        [ax, ay, 1],
        [bx, by, -1],
      ]) {
        const c = end(x + dx * k * 0.35, y + dy * k * 0.35, 0);
        d += `M${end(x, y, e)}Q${c} ${end(x + dx * k, y + dy * k, 0)}Q${c} ${end(x, y, -e)}Z`;
      }
    }
  }
  return d;
}
