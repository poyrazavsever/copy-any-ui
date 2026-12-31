/** The bike in millimetres. The rear axle is 0,0, y points down, the ground is at WHEEL. */

export const WHEEL = 355;
export const FRONT = 1110;
export const BB = { x: 466, y: 60 };
/** Teeth on the chainring and on the rear sprocket: one turn of the pedals is 2.33 turns of the wheel. */
export const RING = 42;
export const COG = 18;
export const RING_R = (RING * 12.7) / (2 * Math.PI);
export const COG_R = (COG * 12.7) / (2 * Math.PI);

export type Size = "S" | "M" | "L";

export const SIZES: Record<
  Size,
  { from: number; to: number; seat: number; head: number; kg: number }
> = {
  S: { from: 150, to: 164, seat: 390, head: 140, kg: 22.6 },
  M: { from: 165, to: 180, seat: 440, head: 170, kg: 23.1 },
  L: { from: 181, to: 198, seat: 500, head: 210, kg: 23.7 },
};

export const sizeFor = (cm: number): Size => (cm < 165 ? "S" : cm < 181 ? "M" : "L");

/** Leg length is close to 47% of body height; the saddle sits at 88.5% of it, measured from the pedal axle. */
export const saddleFor = (cm: number) => Math.round(cm * 10 * 0.47 * 0.885);

/** Saddle above the ground, in centimetres. */
export const saddleGround = (cm: number) => Math.round((saddleFor(cm) * 0.951 + WHEEL - BB.y) / 10);

export const n = (v: number) => Math.round(v * 10) / 10;

/** A point on the steering axis, d millimetres up from the height of the front axle. */
export const steer = (d: number) => ({ x: n(1063.3 - 0.358 * d), y: n(17.9 - 0.934 * d) });
/** A point on the seat tube, d millimetres up from the pedal axle. */
export const post = (d: number) => ({ x: n(BB.x - 0.309 * d), y: n(BB.y - 0.951 * d) });

export function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const p = (a: number) =>
    `${n(cx + r * Math.cos((a * Math.PI) / 180))} ${n(cy + r * Math.sin((a * Math.PI) / 180))}`;
  return `M${p(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
}

/** Thirty two spokes, laced: each leaves the hub at a slant and meets the rim. */
export const SPOKES = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2;
  const lean = (i % 2 ? 1 : -1) * 1.05;
  return `M${n(Math.cos(a - lean) * 27)} ${n(Math.sin(a - lean) * 27)}L${n(Math.cos(a) * 304)} ${n(Math.sin(a) * 304)}`;
}).join("");

/** The two straight runs of the chain: outer tangents of ring and sprocket. */
export const CHAIN = (() => {
  const d = Math.hypot(BB.x, BB.y);
  const tilt = Math.atan2(BB.y, BB.x);
  const open = Math.acos((RING_R - COG_R) / d);
  const at = (cx: number, cy: number, r: number, a: number) =>
    `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  const up = tilt + Math.PI + open;
  const down = tilt + Math.PI - open;
  return `M${at(0, 0, COG_R, up)}L${at(BB.x, BB.y, RING_R, up)}M${at(BB.x, BB.y, RING_R, down)}L${at(0, 0, COG_R, down)}`;
})();
