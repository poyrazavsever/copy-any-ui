import { H, hand, level, PAGES, W } from "./dive";

/*
 * The paper. A page is a line that bends: it is bound at the left edge, and its angle to the table
 * changes along its length. The eye looks straight down on the book, so every upright slice of a
 * bent page stays upright and only grows as it comes nearer. That makes the strips exact.
 */

export const STRIPS = 22;
/** Room around the page, in page units, for the turned pages and the fan. */
export const BOX = { x: -330, y: -120, w: 1600, h: 1080 };
export const STEP = 2.5;
const EYE = { x: 330, y: H * 0.52, z: 5200 };

/** One slice edge: place on the screen, growth, and how the paper is tilted there. */
export type Slice = { x: number; k: number; angle: number };

const smooth = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** t = 0 lies flat on the stack, t = 1 stands with the turned pages at the spine. */
export function bend(page: number, t: number): Slice[] {
  const lift = smooth(t * 1.5);
  const swing = smooth((t - 0.1) / 0.9);
  const rest = 81 - page * 0.2 + hand(page, 21) * 0.5;
  const base = rest * swing;
  const curl = 34 * swing + 74 * Math.sin(Math.PI * lift) * (1 - swing * 0.8);
  const out: Slice[] = [];
  let x = 0;
  let z = 0;
  const long = W / STRIPS;
  for (let i = 0; i <= STRIPS; i++) {
    const u = i / STRIPS;
    const angle = base + curl * u ** 1.35;
    if (i) {
      const a = (angle * Math.PI) / 180;
      x += Math.cos(a) * long;
      z += Math.sin(a) * long;
    }
    const k = EYE.z / (EYE.z - z);
    out.push({ x: EYE.x + (x - EYE.x) * k, k, angle });
  }
  return out;
}

export const top = (k: number) => EYE.y - EYE.y * k;
export const foot = (k: number) => EYE.y + (H - EYE.y) * k;

/** Outline of a run of slices. */
export function outline(s: Slice[], from = 0, to = s.length - 1) {
  let up = "";
  let down = "";
  for (let i = from; i <= to; i++) {
    up += `${i === from ? "M" : "L"}${s[i].x.toFixed(1)} ${top(s[i].k).toFixed(1)}`;
    down = `L${s[i].x.toFixed(1)} ${foot(s[i].k).toFixed(1)}${down}`;
  }
  return `${up}${down}Z`;
}

/** How much light a tilted piece of paper gets: 0 is dark, 1 is bright. The lamp is up on the left. */
export function light(angle: number) {
  const a = (angle * Math.PI) / 180;
  const front = Math.max(0, Math.cos(a) * 0.86 - Math.sin(a) * 0.5);
  const back = Math.max(0, -Math.cos(a) * 0.75 + Math.sin(a) * 0.66);
  return Math.min(1, 0.34 + 0.78 * Math.max(front, back));
}

/** The far edges of the pages still to come: each one shows how high the water stands there. */
export const edges = Array.from({ length: PAGES }, (_, page) => level(page, W));
