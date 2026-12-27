/** Works out how to climb a route: one limb at a time, the other three stay on. */

import { type Ends, LIMBS, settle } from "./body";
import { type Grip, gripPoint, type Hold } from "./routes";

export type Move = { limb: number; to: number };

export const endsOf = (holds: readonly Hold[], grip: Grip) =>
  grip.map((at, limb) => gripPoint(holds[at], limb)) as Ends;

/** How hard it is to hang there. Infinity when nobody could. */
export function strain(ends: Ends) {
  const { body, missing } = settle(ends);
  if (missing > 6) return Number.POSITIVE_INFINITY;
  const [lh, rh, lf, rf] = ends;
  if (Math.min(lf.y, rf.y) < body.hip.y - 36) return Number.POSITIVE_INFINITY;
  if (Math.max(lh.y, rh.y) > body.hip.y - 14) return Number.POSITIVE_INFINITY;
  if (lh.x > rh.x + 40 || lf.x > rf.x + 4) return Number.POSITIVE_INFINITY;
  const feet = (lf.x + rf.x) / 2;
  return (
    Math.max(0, body.chest.y - body.hip.y + 60) / 40 +
    Math.max(0, Math.max(lh.y, rh.y) - body.chest.y) / 40 +
    Math.abs(body.chest.x - feet) / 150 +
    Math.max(0, body.hip.y + 30 - Math.min(lf.y, rf.y)) / 40 +
    Math.max(0, lh.x - rh.x) / 24 +
    Math.max(0, 40 - (rf.x - lf.x)) / 24 +
    Math.max(0, Math.abs(rf.x - lf.x) - 150) / 90 +
    Math.max(0, Math.abs(rh.x - lh.x) - 150) / 90 +
    Math.max(0, Math.abs(lf.y - rf.y) - 90) / 110 +
    Math.max(0, Math.abs(lh.y - rh.y) - 120) / 110
  );
}

/** Best sequence from a grip to both hands on the top hold, or null if there is none. */
export function plan(holds: readonly Hold[], from: Grip, top: number): Move[] | null {
  type Node = { grip: Grip; cost: number; last: number; before: Node | null; move: Move | null };
  const size = holds.length;
  const id = (g: Grip) => ((g[0] * size + g[1]) * size + g[2]) * size + g[3];
  const known = new Map<number, number>();
  const strainOf = (grip: Grip) => {
    const key = id(grip);
    let value = known.get(key);
    if (value === undefined) {
      value = strain(endsOf(holds, grip));
      known.set(key, value);
    }
    return value;
  };
  const goalY = holds[top][1];
  const ahead = (g: Grip) =>
    (Math.max(0, holds[g[0]][1] - goalY) + Math.max(0, holds[g[1]][1] - goalY)) / 190;

  const open: Node[] = [{ grip: from, cost: 0, last: -1, before: null, move: null }];
  const best = new Map<number, number>([[id(from), 0]]);
  const closed = new Set<number>();
  while (open.length) {
    let pick = 0;
    let low = Number.POSITIVE_INFINITY;
    for (let i = 0; i < open.length; i++) {
      const total = open[i].cost + ahead(open[i].grip);
      if (total < low) {
        low = total;
        pick = i;
      }
    }
    const node = open.splice(pick, 1)[0];
    const key = id(node.grip);
    if (closed.has(key)) continue;
    closed.add(key);
    if (node.grip[0] === top && node.grip[1] === top) {
      const moves: Move[] = [];
      for (let n: Node | null = node; n?.move; n = n.before) moves.unshift(n.move);
      return moves;
    }
    for (let limb = 0; limb < LIMBS.length; limb++) {
      for (let to = 0; to < size; to++) {
        if (node.grip[limb] === to) continue;
        if (node.grip.includes(to) && !(limb < 2 && node.grip[1 - limb] === to && to === top)) {
          continue;
        }
        const grip = [...node.grip] as Grip;
        grip[limb] = to;
        const next = id(grip);
        if (closed.has(next)) continue;
        const hard = strainOf(grip);
        if (hard === Number.POSITIVE_INFINITY) continue;
        const cost = node.cost + 1 + hard * 0.55 + (node.last === limb ? 0.6 : 0);
        if (cost >= (best.get(next) ?? Number.POSITIVE_INFINITY)) continue;
        best.set(next, cost);
        open.push({ grip, cost, last: limb, before: node, move: { limb, to } });
      }
    }
  }
  return null;
}
