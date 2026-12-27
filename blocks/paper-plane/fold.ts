import { clamp, mix, smooth } from "./space";

/*
 * The classic dart from one A4 sheet, 210 by 297. Every crease of it runs through the nose, the middle of
 * the top edge. So the sheet is a fan of sectors round that point, and a fold turns some of them about a ray.
 */

export const HALF = 105;
export const LONG = 297;
/** Where the hand holds it, measured from the bottom edge. */
export const GRIP = 132;

const RAD = Math.PI / 180;
/** The wing crease. It leaves a keel of about 28 mm at the tail. */
const WING = 5.4 * RAD;
const SIDE = 22.5 * RAD;
const CORNER = 45 * RAD;
/** The ray through the bottom corner of the sheet: the outline turns there. */
const TAIL = Math.atan(HALF / LONG);
const RAYS = [
  0,
  WING,
  TAIL,
  SIDE,
  CORNER - WING,
  CORNER,
  CORNER + WING,
  3 * SIDE,
  2 * CORNER - WING,
  2 * CORNER,
];
const ACROSS = 3;
const ALONG = 10;
/** Paper on paper, a little thicker than life. */
const SHEET = 1;

export type Folds = {
  /** Each half towards the other. */
  shut: number;
  corner: [number, number];
  side: [number, number];
  wing: number;
  /** The gentle curve of a sheet nobody has touched yet. */
  curl: number;
  /** How much the wings still bend. A finished plane holds them straight. */
  stiff: number;
};

/** All angles for a place between the flat sheet (0) and the finished plane (1). */
export function foldsAt(p: number): Folds {
  const step = (i: number) => smooth(p * 6 - i);
  const first = clamp(p * 6);
  const last = clamp(p * 6 - 5);
  const closed = smooth(last / 0.42);
  const down = smooth((last - 0.3) / 0.38);
  const open = smooth((last - 0.66) / 0.34);
  const crease = Math.sin(first * Math.PI) * 62 + smooth(first) * 4;
  const shut = mix(mix(crease, 88, closed), 78, open);
  return {
    shut: shut * RAD,
    corner: [step(1) * Math.PI, step(2) * Math.PI],
    side: [step(3) * Math.PI, step(4) * Math.PI],
    wing: mix(down * 160, 70, open) * RAD,
    curl: 1 - smooth(p * 3.5),
    stiff: 0.24 - open * 0.2,
  };
}

type P = [number, number, number];

/** Turns a point about a ray from the nose. The far edge of the paper lags behind, so it bends. */
function turn(p: P, ray: number, angle: number, reach: number, soft = 0.24) {
  if (!angle) return;
  const ux = Math.sin(ray);
  const uy = -Math.cos(ray);
  const y = p[1] - LONG;
  const along = p[0] * ux + y * uy;
  const d = p[0] * -uy + y * ux;
  const a = angle * (1 - soft * Math.abs(Math.sin(angle)) * clamp(d / reach));
  const c = Math.cos(a);
  const s = Math.sin(a);
  const out = d * c - p[2] * s;
  const up = d * s + p[2] * c;
  p[0] = along * ux + out * -uy;
  p[1] = LONG + along * uy + out * ux;
  p[2] = up;
}

/** Where a point of the flat sheet has gone. `a` is its ray, on the right half. */
function moved(p: P, a: number, f: Folds, half: 0 | 1) {
  const corner = f.corner[half];
  const side = f.side[half];
  const isCorner = a > CORNER;
  const isSide = a > SIDE && a < 3 * SIDE;
  p[2] += f.curl * 0.0011 * p[0] * p[0];
  // The corner comes to lie on the sheet. Turned over with the side, it ends up under it.
  if (isCorner) {
    turn(p, CORNER, corner, 74);
    p[2] += (corner / Math.PI) * SHEET;
  }
  if (isSide) {
    turn(p, SIDE, side, 60);
    p[2] += (side / Math.PI) * SHEET * 3;
  }
  // The wing takes along everything that lies on it by now.
  const lies = a < SIDE ? a : a < CORNER ? CORNER - a : a < 3 * SIDE ? a - CORNER : 2 * CORNER - a;
  if (f.wing && lies > WING) turn(p, WING, -f.wing, 90, f.stiff);
  turn(p, 0, f.shut, 4000);
}

const GRID = (ACROSS + 1) * (ALONG + 1);
const SECTORS = RAYS.length - 1;
/** x, y, z, normal x 3, u, v, edge */
export const STRIDE = 9;
const RIM = (ACROSS + 1) * 2;
export const VERTICES = (GRID + RIM) * SECTORS * 2;

/** The triangles never change, only where their corners are. */
export function triangles() {
  const list: number[] = [];
  for (let s = 0; s < SECTORS * 2; s++) {
    const from = s * (GRID + RIM);
    const quad = (a: number, b: number, c: number, d: number) => list.push(a, b, c, b, d, c);
    for (let v = 0; v < ALONG; v++)
      for (let u = 0; u < ACROSS; u++) {
        const k = from + v * (ACROSS + 1) + u;
        quad(k, k + 1, k + ACROSS + 1, k + ACROSS + 2);
      }
    for (let u = 0; u < ACROSS; u++) {
      const k = from + GRID + u * 2;
      quad(k, k + 1, k + 2, k + 3);
    }
  }
  return new Uint16Array(list);
}

/** Folds the sheet and writes every vertex. The printed side has its normal towards you when flat. */
export function fold(p: number, into: Float32Array) {
  const f = foldsAt(p);
  const spot: P = [0, 0, 0];
  let at = 0;
  for (const half of [0, 1] as const) {
    const flip = half ? -1 : 1;
    for (let s = 0; s < SECTORS; s++) {
      const [r0, r1] = [RAYS[s], RAYS[s + 1]];
      const middle = (r0 + r1) / 2;
      const edge = (r: number): [number, number] => {
        const far = r <= TAIL + 1e-9 ? LONG / Math.cos(r) : HALF / Math.sin(r);
        return [Math.sin(r) * far, LONG - Math.cos(r) * far];
      };
      const [e0, e1] = [edge(r0), edge(r1)];
      const from = at;
      for (let v = 0; v <= ALONG; v++)
        for (let u = 0; u <= ACROSS; u++) {
          const k = Math.max(0.0005, v / ALONG);
          const x = mix(e0[0], e1[0], u / ACROSS) * k;
          const y = LONG + (mix(e0[1], e1[1], u / ACROSS) - LONG) * k;
          spot[0] = x;
          spot[1] = y;
          spot[2] = 0;
          moved(spot, middle, f, half);
          into[at] = spot[0] * flip;
          into[at + 1] = spot[1] - GRIP;
          into[at + 2] = spot[2];
          into[at + 6] = 0.5 + (x * flip) / (HALF * 2);
          into[at + 7] = 1 - y / LONG;
          into[at + 8] = 0;
          at += STRIDE;
        }
      // Normals from the neighbours inside the sector, so every crease stays sharp.
      const row = (ACROSS + 1) * STRIDE;
      for (let v = 0; v <= ALONG; v++)
        for (let u = 0; u <= ACROSS; u++) {
          const here = from + v * row + u * STRIDE;
          const a = u < ACROSS ? here : here - STRIDE;
          const b = a + STRIDE;
          const c = v < ALONG ? here : here - row;
          const d = c + row;
          const [ax, ay, az] = [
            into[b] - into[a],
            into[b + 1] - into[a + 1],
            into[b + 2] - into[a + 2],
          ];
          const [bx, by, bz] = [
            into[d] - into[c],
            into[d + 1] - into[c + 1],
            into[d + 2] - into[c + 2],
          ];
          let nx = by * az - bz * ay;
          let ny = bz * ax - bx * az;
          let nz = bx * ay - by * ax;
          const l = (Math.hypot(nx, ny, nz) || 1) * flip;
          nx /= l;
          ny /= l;
          nz /= l;
          into[here + 3] = nx;
          into[here + 4] = ny;
          into[here + 5] = nz;
        }
      // A thin strip round the outside: the thickness of the paper.
      for (let u = 0; u <= ACROSS; u++) {
        const src = from + ALONG * row + u * STRIDE;
        for (const k of [0.3, -0.3]) {
          for (let i = 0; i < STRIDE; i++) into[at + i] = into[src + i];
          for (let i = 0; i < 3; i++) into[at + i] += into[src + 3 + i] * k;
          into[at + 8] = 1;
          at += STRIDE;
        }
      }
    }
  }
}
