/**
 * The lines live in a 100 by 100 box that is stretched over the gap between
 * the tiles and the panel. `along` runs from the tile to the panel, `across`
 * is the side step. Stacked layouts swap the two.
 */
export type Way = "over" | "back";
/** A connected tool that is not shown keeps one thin line, "rest". */
export type Line = Way | "rest";
export type Shape = "wide" | "stacked";
type Point = { x: number; y: number };

const PORTS: Record<Shape, Record<Line, number>> = {
  wide: { over: 20, back: 51.1, rest: 35.5 },
  stacked: { over: 44, back: 56, rest: 50 },
};
/** Middles of the three tiles, with the space between them counted in. */
const SLOTS = [15.8, 50, 84.2];
const SIDE: Record<Line, number> = { over: -1, back: 1, rest: 0 };
const STEP: Record<Shape, number> = { wide: 3.4, stacked: 5 };

/** Point at t, where 0 is the tile and 1 is the panel. */
export function pointAt(t: number, slot: number, way: Line, shape: Shape, flipped: boolean): Point {
  const from = SLOTS[slot] + SIDE[way] * STEP[shape];
  const to = PORTS[shape][way];
  const u = 1 - t;
  const near = u * u * u + 3 * u * u * t;
  const a = (3 * u * u * t * 0.5 + 3 * u * t * t * 0.5 + t * t * t) * 100;
  const along = flipped ? 100 - a : a;
  const across = from * near + to * (1 - near);
  return shape === "wide" ? { x: along, y: across } : { x: across, y: along };
}

export function linePath(slot: number, way: Line, shape: Shape, flipped: boolean) {
  const at = (t: number) => pointAt(t, slot, way, shape, flipped);
  const a = at(0);
  const b = at(1);
  return shape === "wide"
    ? `M${a.x} ${a.y}C50 ${a.y} 50 ${b.y} ${b.x} ${b.y}`
    : `M${a.x} ${a.y}C${a.x} 50 ${b.x} 50 ${b.x} ${b.y}`;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Keyframes in container units, so a parcel stays on its line when resized. */
export function parcelFrames(slot: number, way: Way, shape: Shape, flipped: boolean): Keyframe[] {
  const steps = 28;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const p = ease(i / steps);
    const { x, y } = pointAt(way === "over" ? 1 - p : p, slot, way, shape, flipped);
    return {
      transform: `translate(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqh)`,
      opacity: 1,
    };
  });
}
