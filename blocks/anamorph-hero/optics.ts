/*
 * A cylinder mirror on a table, worked out with nothing but rays.
 * The mirror stands at 0,0 with radius 1. The table is the plane z = 0.
 * The picture is laid out for one place only: HOME. Every point of it is sent from that eye to
 * the mirror and from there down to the paper, and that is where the paint goes.
 */

export type Point = [number, number];
export type Eye = { round: number };

export const HEIGHT = 3.25;
/** Where the eye is: this far away, this high above the table. */
export const FAR = 22;
export const TILT = (44 * Math.PI) / 180;
/** The sheet, in table units, and the square the paint texture covers. */
export const SHEET = { left: -3.9, right: 3.9, front: -4.75, back: 1.9 };
export const SPAN = 5;

type V3 = [number, number, number];

/** Turns a place in the picture plane into a ray. That plane stands upright to the eye, at 0,0,0. */
export function rayFrom(round: number, x: number, y: number): { from: V3; way: V3 } {
  const [s, c] = [Math.sin(round), Math.cos(round)];
  const [st, ct] = [Math.sin(TILT), Math.cos(TILT)];
  const from: V3 = [FAR * ct * s, -FAR * ct * c, FAR * st];
  const to: V3 = [x * c - y * st * s, x * s + y * st * c, y * ct];
  return { from, way: [to[0] - from[0], to[1] - from[1], to[2] - from[2]] };
}

export type Hit = { on: "mirror" | "table"; at: Point };

/** What the eye sees at x, y of the picture plane: the table, or the table by way of the mirror. */
export function look(round: number, x: number, y: number): Hit {
  const { from, way } = rayFrom(round, x, y);
  const a = way[0] ** 2 + way[1] ** 2;
  const b = from[0] * way[0] + from[1] * way[1];
  const c = from[0] ** 2 + from[1] ** 2 - 1;
  const inside = b * b - a * c;
  if (inside > 0) {
    const t = (-b - Math.sqrt(inside)) / a;
    const z = from[2] + way[2] * t;
    if (z > 0 && z < HEIGHT) {
      const [nx, ny] = [from[0] + way[0] * t, from[1] + way[1] * t];
      const turn = 2 * (way[0] * nx + way[1] * ny);
      const on = -z / way[2];
      return {
        on: "mirror",
        at: [nx + (way[0] - turn * nx) * on, ny + (way[1] - turn * ny) * on],
      };
    }
  }
  const t = -from[2] / way[2];
  return { on: "table", at: [from[0] + way[0] * t, from[1] + way[1] * t] };
}

/** The part of the mirror that carries the picture, seen from home. */
const FRAME = { wide: 0.83, low: -0.32, high: 1.56 };

/** From the picture (-1 to 1 both ways) to the picture plane of the eye. */
export const inFrame = (x: number, y: number): Point => [
  x * FRAME.wide,
  FRAME.low + ((y + 1) / 2) * (FRAME.high - FRAME.low),
];

/** From the picture to the paper. */
export const smear = (x: number, y: number): Point => look(0, ...inFrame(x, y)).at;
