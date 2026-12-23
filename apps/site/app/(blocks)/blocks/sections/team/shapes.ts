/**
 * Every shape is a list of radii, one per 2 degrees around the centre, so any shape can turn into any
 * other by mixing two lists. Angle 0 points right, and y grows downwards.
 */
export const STEPS = 180;
export type ShapeName = "circle" | "triangle" | "diamond" | "clover";

const TAU = Math.PI * 2;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Distance to the edge of a regular polygon with its first corner at `turn`. */
function polygon(sides: number, size: number, turn: number) {
  const wedge = TAU / sides;
  return (a: number) => {
    const off = ((((a - turn) % wedge) + wedge) % wedge) - wedge / 2;
    return (size * Math.cos(wedge / 2)) / Math.cos(off);
  };
}

/** Four touching circles on the diagonals. */
function clover(a: number) {
  const lobe = 47;
  const away = 65;
  let far = 0;
  for (let i = 0; i < 4; i++) {
    const off = wrap(a - (TAU / 8 + (i * TAU) / 4));
    const side = away * Math.sin(off);
    if (Math.abs(off) < TAU / 4 && Math.abs(side) <= lobe)
      far = Math.max(far, away * Math.cos(off) + Math.sqrt(lobe * lobe - side * side));
  }
  return far;
}

const make: Record<ShapeName, (a: number) => number> = {
  circle: () => 92,
  triangle: polygon(3, 122, -TAU / 4),
  diamond: polygon(4, 116, 0),
  clover,
};

export const radii = Object.fromEntries(
  Object.entries(make).map(([name, at]) => [
    name,
    Array.from({ length: STEPS }, (_, i) => at((i / STEPS) * TAU)),
  ]),
) as Record<ShapeName, number[]>;

export function outline(from: number[], to: number[], mix: number) {
  let d = "";
  for (let i = 0; i < STEPS; i++) {
    const a = (i / STEPS) * TAU;
    const r = (from[i] as number) + ((to[i] as number) - (from[i] as number)) * mix;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }
  return `${d}Z`;
}
