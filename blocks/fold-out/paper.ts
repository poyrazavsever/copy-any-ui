import { H, W } from "./prints";

/*
 * The leaflet as numbers. Panel 0 is the cover; every other panel hangs on the right edge of the one
 * before it. Hinges bend one way, then the other: 0 is flat, 178 is folded shut.
 */

export const SHUT = 178;
export const REST = 54;

/** Where the sheet can rest: here the folded part lies behind the last open panel, never on top. */
export const STOPS = [0, 2, 4, 5];
export const nearest = (v: number) =>
  STOPS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

export type View = { side: "front" | "map"; day: number | null };

/** Everything the springs chase: six rotations, then the way the sheet is held. */
export type Pose = {
  turn: number[];
  flip: number;
  tiltX: number;
  tiltZ: number;
  scale: number;
  x: number;
  z: number;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const unit = (t: number) => Math.min(1, Math.max(0, t));
const rad = (d: number) => (d * Math.PI) / 180;

/** Follows the folds from the left edge: where each crease is, and which way each panel faces. */
export function walk(turn: number[]) {
  const edges = [{ x: 0, z: 0 }];
  const faces: number[] = [];
  let a = 0;
  for (const t of turn) {
    a += t;
    faces.push(a);
    const last = edges[edges.length - 1];
    edges.push({ x: last.x + Math.cos(rad(a)) * W, z: last.z - Math.sin(rad(a)) * W });
  }
  return { edges, faces };
}

export function pose(open: number, view: View, width: number, height: number): Pose {
  const phone = width < 700;
  const roomX = width - (phone ? 48 : 210);
  const roomY = height - (phone ? 170 : 200);

  if (view.side === "front" && view.day !== null) {
    // One panel faces you, its neighbours stand away from it at an angle.
    const d = view.day;
    const away = d % 2 ? -62 : 62;
    const faces = Array.from({ length: 6 }, (_, i) => (i === d ? 0 : (i - d) % 2 ? away : -away));
    const turn = faces.map((f, i) => f - (i ? faces[i - 1] : 0));
    const { edges } = walk(turn);
    return {
      turn,
      flip: 0,
      tiltX: 0,
      tiltZ: 0,
      scale: Math.min(1.42, roomX / W, (roomY + 40) / H),
      x: edges[d].x + W / 2,
      z: edges[d].z,
    };
  }

  const map = view.side === "map";
  const rest = map ? 26 : REST;
  const turn = Array.from({ length: 6 }, (_, k) => {
    if (k === 0) return (-rest / 2) * (map ? 1 : ease(unit(open)));
    const t = map ? 1 : ease(unit(open - k + 1));
    return (k % 2 ? 1 : -1) * mix(SHUT, rest, t);
  });
  const { edges } = walk(turn);
  const min = Math.min(...edges.map((e) => e.x));
  const max = Math.max(...edges.map((e) => e.x));
  const span = max - min;
  const least = phone ? 0.84 : 0.5;
  const scale = Math.max(least, Math.min(1.12, roomX / span, (roomY - 30) / H));
  const half = roomX / 2 / scale;
  let x = (min + max) / 2;
  // Too long for the window: keep the edge that is being pulled in sight.
  if (span / 2 > half) x = map ? mix(min + half, max - half, open / 5) : max - half;
  return {
    turn,
    flip: map ? 180 : 0,
    tiltX: map ? 8 : 16,
    tiltZ: map ? 0 : mix(-3, -7, unit(open)),
    scale,
    x,
    z: edges.reduce((sum, e) => sum + e.z, 0) / edges.length,
  };
}

/** A vector of the pose, so one spring loop can treat all of it alike. */
export const flat = (p: Pose) => [...p.turn, p.flip, p.tiltX, p.tiltZ, p.scale, p.x, p.z];

export const hold = (v: number[]) =>
  `scale(${v[9]}) rotateX(${v[7]}deg) rotateZ(${v[8]}deg) rotateY(${v[6]}deg) translate3d(${-v[10]}px, ${-H / 2}px, ${-v[11]}px)`;

/** How much a panel turned by `a` degrees loses of the light that falls in from the upper left. */
export const shade = (a: number) => {
  const lit = Math.cos(rad(a)) * 0.86 - Math.sin(rad(a)) * 0.5;
  return unit((0.93 - lit) * 0.52);
};
