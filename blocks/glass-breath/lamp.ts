/** The glass as a handful of numbers. The shader, the text and the price all read these. */

export type Shape = {
  /** Widest radius and height, in units of half the stage. */
  radius: number;
  height: number;
  /** Where the widest place sits, 0 at the neck, 1 at the bottom. */
  belly: number;
  /** Waists left by breathing in between: place and depth. */
  waists: [number, number, number, number];
  /** How far the ribs wind around the glass, in radians. */
  twist: number;
  /** A glass that was not turned hangs a little to one side. */
  lean: number;
};

export const COLOURS = [
  { id: "rose", name: "Smoky rose" },
  { id: "green", name: "Bottle green" },
  { id: "both", name: "Both, joined hot" },
] as const;

export type ColourId = (typeof COLOURS)[number]["id"];

/** How much light two walls of glass let through, per channel. */
export const TINT: Record<"rose" | "green", readonly [number, number, number]> = {
  rose: [0.88, 0.2, 0.28],
  green: [0.03, 0.46, 0.21],
};

export const ROUND = 1.02;
export const LONGEST = 1.6;
export const WIDEST = 0.76;

/** Same glass, other proportions: what goes into the length is missing in the width. */
export function shapeOf(
  volume: number,
  aspect: number,
  more: Pick<Shape, "waists" | "twist" | "lean">,
): Shape {
  const radius = 0.475 * Math.cbrt(Math.max(0.02, volume) / aspect);
  const long = Math.max(0, Math.min(1, (aspect - ROUND) / (LONGEST - ROUND)));
  return { radius, height: 2 * radius * aspect, belly: 0.52 + 0.13 * long, ...more };
}

const CM = 40;

export type Lamp = {
  number: number;
  shape: Shape;
  seconds: number;
  wide: number;
  tall: number;
  price: number;
  verdict: string;
};

export function lampOf(number: number, shape: Shape, seconds: number): Lamp {
  const wide = Math.round(shape.radius * 2 * CM);
  const tall = Math.round(shape.height * CM);
  const ratio = shape.height / (2 * shape.radius);
  const size = shape.radius > 0.42 ? "big" : shape.radius > 0.34 ? "middling" : "small";
  const form = ratio > 1.3 ? "drop" : ratio < 0.92 ? "pebble" : "moon";
  return {
    number,
    shape,
    seconds,
    wide,
    tall,
    // by the glass that is in it, in steps of five pounds
    price: Math.round((90 + wide * wide * tall * 0.0046) / 5) * 5,
    verdict: `A ${size} ${form}`,
  };
}

export const firstLamp = lampOf(
  213,
  shapeOf(0.92, 1.0, { waists: [0, 0, 0, 0], twist: 1.15, lean: 0 }),
  3.4,
);

/** Without movement a press simply brings the next one from the shelf. */
export const shelf: Shape[] = [
  shapeOf(0.8, 1.48, { waists: [0, 0, 0, 0], twist: 0.35, lean: 0.012 }),
  shapeOf(0.95, 0.8, { waists: [0, 0, 0, 0], twist: 2.3, lean: 0 }),
  shapeOf(0.72, 1.24, { waists: [0.4, 0.2, 0, 0], twist: 1.5, lean: 0 }),
  firstLamp.shape,
];
