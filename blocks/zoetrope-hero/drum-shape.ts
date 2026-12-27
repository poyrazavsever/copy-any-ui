import { POSES } from "./rig";

/**
 * The drum, measured in its own radius. The eye sits a little above the rim, so that a line through the
 * bottom of a slot meets the bottom of the strip on the far wall, and one through the top meets its top.
 */
export const DRUM = {
  high: 0.35,
  slotFrom: 0.15,
  slotTo: 0.315,
  /** Part of the pitch that is open. */
  slotWide: 0.06,
  strip: 0.215,
  figure: 0.195,
  /** The second strip, glued to the outside, with two drawings for each slot. */
  bandFrom: 0.018,
  bandTo: 0.132,
  eyeFar: 12,
  eyeHigh: 0.975,
  /** What the picture shows, from below the drum to above its far rim. */
  low: -0.03,
  top: 0.465,
};
export const PITCH = (Math.PI * 2) / POSES;
export const SEEN = DRUM.top - DRUM.low;

/** A point of the drum on the picture. angle 0 faces you. */
export function project(angle: number, y: number): [number, number] {
  const k = (DRUM.eyeFar - 1) / (DRUM.eyeFar - Math.cos(angle));
  return [Math.sin(angle) * k, DRUM.eyeHigh + (y - DRUM.eyeHigh) * k];
}

/** Where the line of sight through a point x of the picture meets the near and the far wall. */
export function through(x: number) {
  const d = DRUM.eyeFar;
  const a = x * x + (d - 1) ** 2;
  const b = d * (d - 1);
  const root = Math.sqrt(Math.max(0, b * b - a * (d * d - 1)));
  const hit = (s: number) => Math.atan2(s * x, d - s * (d - 1));
  const far = hit((b + root) / a);
  return { near: hit((b - root) / a), far: far < 0 ? far + Math.PI * 2 : far };
}

/** Middle of the standing picture number j while the drum runs, and how wide it looks. */
export function standing(j: number) {
  const find = (wanted: number) => {
    let low = -0.94;
    let high = 0.94;
    for (let i = 0; i < 30; i++) {
      const x = (low + high) / 2;
      const { near, far } = through(x);
      if ((near - far + Math.PI) / PITCH < wanted) low = x;
      else high = x;
    }
    return low;
  };
  const x = find(j);
  return { x, wide: find(j + 0.5) - find(j - 0.5), far: through(x).far };
}
