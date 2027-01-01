import type { Pitch, Want } from "./data";

/** The map is 390 wide and runs from 32 above zero, for the tops of the trees, down into the lake. */
export const MAP = { wide: 390, top: 32, high: 462 };
/** So many units are one metre. */
export const METRE = 6;

/** Middle and size of every tree. */
export const TREES: [number, number, number][] = [
  [96, 8, 20],
  [150, -2, 24],
  [212, 6, 22],
  [274, -4, 26],
  [334, 8, 24],
  [376, 40, 28],
  [366, 92, 22],
  [384, 138, 24],
  [322, 196, 17],
  [378, 214, 24],
  [372, 262, 18],
  [14, 262, 15],
];

export const TAPS: [number, number][] = [
  [318, 158],
  [92, 264],
];

/** Afternoon shadows fall this way, in tree sizes. */
export const SHADOW = { x: -1.5, y: 0.9 };

export const SHORE = "M0 352C60 340 110 356 170 346S290 334 330 320S372 300 390 302";
export const LAKE = `${SHORE}V430H0Z`;
export const TRACKS = "M36 -40V180M36 97H342V180H36M200 180V262M36 264H290";

const NEAR = 20;
/** Metres to the closest tap. */
export const toTap = (pitch: Pitch) =>
  Math.round(Math.min(...TAPS.map(([x, y]) => Math.hypot(pitch.x - x, pitch.y - y))) / METRE);

/** Does a pitch have everything that is switched on? */
export const suits = (pitch: Pitch, wants: Want[]) =>
  wants.every((want) =>
    want === "tap" ? toTap(pitch) <= NEAR : want === "shade" ? pitch.shade : pitch.lake,
  );
