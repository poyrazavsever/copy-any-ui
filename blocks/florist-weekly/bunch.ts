import type { SingleId } from "./fridays";

export type Flower = SingleId | "anemone" | "stock";

export const MOUTH = 500;
export const MIDDLE = 320;
const FLOOR = 786;

/** Lean in radians, reach from the mouth of the vase, turn of the head in degrees. */
export type Stem = { flower: Flower; lean: number; reach: number; turn: number; leaf?: number };

/** In the order they go into the vase: seven make a small bunch, eleven a medium, fifteen a large. */
export const stems: Stem[] = [
  { flower: "ranunculus", lean: -0.08, reach: 262, turn: 10 },
  { flower: "tulip", lean: 0.46, reach: 300, turn: 0, leaf: 1 },
  { flower: "stock", lean: -0.34, reach: 285, turn: 0 },
  { flower: "allium", lean: 0.14, reach: 390, turn: 0 },
  { flower: "daisy", lean: -0.72, reach: 296, turn: 8 },
  { flower: "anemone", lean: 0.36, reach: 196, turn: 14 },
  { flower: "tulip", lean: -0.58, reach: 178, turn: 0, leaf: -1 },
  { flower: "daisy", lean: 0.8, reach: 318, turn: 0 },
  { flower: "anemone", lean: -0.12, reach: 372, turn: 30 },
  { flower: "ranunculus", lean: 0.88, reach: 208, turn: 40 },
  { flower: "ranunculus", lean: -0.98, reach: 226, turn: 0 },
  { flower: "stock", lean: 0.42, reach: 372, turn: 0 },
  { flower: "allium", lean: -0.52, reach: 402, turn: 0 },
  { flower: "daisy", lean: -0.14, reach: 146, turn: 20 },
  { flower: "tulip", lean: 0.66, reach: 402, turn: 0, leaf: 1 },
];

/** The whole bunch leans back against its heavy side. */
export function balance(weights: number[]) {
  let sum = 0;
  let all = 0;
  for (let i = 0; i < stems.length; i++) {
    sum += weights[i] * stems[i].lean;
    all += weights[i];
  }
  return all ? (-1.5 * sum) / all : 0;
}

const clamp = (v: number, most: number) => Math.max(-most, Math.min(most, v));
const n = (v: number) => v.toFixed(1);

/** Where a stem touches foot, rim and head for a given lean, and how far it is still lifted out. */
export function place(stem: Stem, lean: number, lift: number) {
  // Every stem finds its own spot on the bottom, so they do not all cross in one point.
  const own = ((stem.reach * 7 + stem.turn * 3) % 45) - 22;
  const foot = MIDDLE + clamp(own - lean * 44, 46);
  const rim = MIDDLE + clamp(own * 0.35 + lean * 66, 58);
  const depth = FLOOR - MOUTH;
  const size = Math.hypot(rim - foot, depth);
  const dx = (rim - foot) / size;
  const dy = -depth / size;
  const x = MIDDLE + Math.sin(lean) * stem.reach;
  const y = MOUTH - Math.cos(lean) * stem.reach;
  const end = lean * 1.2;
  const bend = stem.reach * 0.38;
  const c1x = rim + dx * bend;
  const c1y = MOUTH + dy * bend;
  const c2x = x - Math.sin(end) * bend;
  const c2y = y + Math.cos(end) * bend;
  const angle = (end * 180) / Math.PI;
  const upright = stem.flower === "tulip" || stem.flower === "stock";
  // The leaf sits a third of the way up the curve.
  const lx = 0.343 * rim + 0.441 * c1x + 0.189 * c2x + 0.027 * x;
  const ly = 0.343 * MOUTH + 0.441 * c1y + 0.189 * c2y + 0.027 * y;
  return {
    whole: `translate(${n(dx * lift)} ${n(dy * lift)})`,
    path: `M${n(foot)} ${FLOOR}L${n(rim)} ${MOUTH}C${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(x)} ${n(y)}`,
    head: `translate(${n(x)} ${n(y)}) rotate(${n(upright ? angle : angle * 0.5 + stem.turn)})`,
    leaf: `translate(${n(lx)} ${n(ly)}) rotate(${n(angle * 0.6)}) scale(${stem.leaf ?? 1} 1)`,
  };
}

/** Taller stems stand behind shorter ones. */
export const backToFront = stems.map((_, i) => i).sort((a, b) => stems[b].reach - stems[a].reach);
