/*
 * How a record stands in the crate. `d` is its place behind the front one (negative: already flicked
 * towards you), `tip` its lean in degrees and `lift` how far it is pulled out. All lengths are shares of
 * the sleeve's own size, so the same words work on the server and at every width.
 */

export const PITCH = 17;
export const YAW = 27;
const GAP = 0.2;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** The lean a record wants to have at its place: a little back, or fallen over to the front. */
export const lean = (d: number) => {
  const t = ease(clamp(-d));
  return (d > 0 ? 7 + Math.min(4, d) : 7) * (1 - t) - 74 * t;
};

export function pose(d: number, tip: number, lift: number) {
  const over = clamp(-d);
  const x = lift * -0.15;
  const y = lift * -0.31 - over * 0.02;
  const z = (d > 0 ? -d * GAP : over * 0.12 + Math.max(0, -d - 1) * 0.045) + lift * 0.12;
  const size = (v: number) => `calc(var(--s) * ${v.toFixed(4)})`;
  return `translate3d(${size(x)},${size(y)},${size(z)}) rotateY(${(YAW * 0.8 * lift).toFixed(2)}deg) rotateX(${(tip * (1 - lift) + PITCH * 0.85 * lift).toFixed(2)}deg)`;
}

/** How dark it is at that place. */
export const dusk = (d: number, lift: number) =>
  (d > 0 ? Math.min(0.62, 0.16 + d * 0.1) * Math.min(1, d * 1.6) : clamp(-d) * 0.25) *
  (1 - clamp(lift));
