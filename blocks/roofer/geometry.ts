/** The house in metres, seen from one fixed direction. x runs along the ridge, y to the street, z up. */
const TURN = (32 * Math.PI) / 180;
const TILT = (35 * Math.PI) / 180;
const PITCH = 0.84;

const cosT = Math.cos(TURN);
const sinT = Math.sin(TURN);
const sinE = Math.sin(TILT);
const cosE = Math.cos(TILT);

export type P3 = readonly [number, number, number];

/** Metres to drawing units, one hundred to the metre. */
export function project(x: number, y: number, z: number): [number, number] {
  return [(y * sinT - x * cosT) * 100, ((x * sinT + y * cosT) * sinE - z * cosE) * 100];
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = ([x, y, z]: P3) => {
  const [a, b] = project(x, y, z);
  return `${r1(a)} ${r1(b)}`;
};
export const face = (...pts: P3[]) => `M${pts.map(pt).join("L")}Z`;
export const line = (...pts: P3[]) => `M${pts.map(pt).join("L")}`;

export const VIEW = { x: -1400, y: -440, w: 1910, h: 1210 };

/* Main roof: ridge along x at y = 3.5. Wing: ridge along y at x = 3.45. */
export const RIDGE_Y = 3.5;
export const RIDGE_Z = 7.94;
export const WING_X = 3.45;
export const WING_Z = 6.89;
export const WING_START = 4.75;
export const FLAT_Z = 2.95;

export const main = (y: number, lift = 0) => RIDGE_Z - Math.abs(y - RIDGE_Y) * PITCH + lift;
export const wing = (x: number, lift = 0) => WING_Z - Math.abs(x - WING_X) * PITCH + lift;

/** A point on the street side of the main roof. */
export const M = (x: number, y: number, lift = 0): P3 => [x, y, main(y, lift)];
/** A point on the wing roof. */
export const W = (x: number, y: number, lift = 0): P3 => [x, y, wing(x, lift)];

/** Height of whatever the rain meets first, 0 is the ground. */
export function roofAt(x: number, y: number) {
  let h = 0;
  if (x > -0.25 && x < 11.25 && y > -0.35 && y < 7.35) h = main(y);
  if (x > 0.85 && x < 6.05 && y > WING_START && y < 10.25) h = Math.max(h, wing(x));
  if (!h && x >= 11 && x < 14.5 && y > 1.1 && y < 6.3) h = FLAT_Z;
  return h;
}

/** Outline of the whole house on the drawing, so rain behind it disappears. */
const outline = (
  [
    [14.5, 6.3, 0],
    [14.5, 1.1, 0],
    [14.5, 1.1, FLAT_Z],
    [11.25, 1.1, FLAT_Z],
    [11.25, -0.35, main(-0.35)],
    [-0.25, -0.35, main(-0.35)],
    [-0.25, 7.35, main(7.35)],
    [0.85, 10.25, wing(0.85)],
    [1.2, 10, 0],
    [5.7, 10, 0],
    [5.7, 7, 0],
    [11, 7, 0],
  ] as P3[]
).map((p) => project(...p));

export function insideHouse(px: number, py: number) {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, ay] = outline[i];
    const [bx, by] = outline[j];
    if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

export const COURSE = 0.3;
export const TILE = 0.34;

/** Courses and staggered joints of the big slope and of the wing. */
export function tiling() {
  const big: string[] = [];
  const side: string[] = [];
  const far: string[] = [];
  for (let i = 1; i <= 12; i++) {
    const y = RIDGE_Y + i * COURSE;
    const edge = y < WING_START ? -0.25 : WING_X + (y - WING_START);
    big.push(line(M(edge, y), M(11.25, y)));
    if (y >= WING_START) {
      const near = WING_X - (y - WING_START);
      if (near > -0.25) big.push(line(M(-0.25, y), M(near, y)));
    }
    far.push(line(M(-0.25, RIDGE_Y - i * COURSE), M(11.25, RIDGE_Y - i * COURSE)));
  }
  for (let i = 0; i <= 12; i++) {
    const y0 = RIDGE_Y + i * COURSE;
    const y1 = Math.min(y0 + COURSE, 7.35);
    const edge = y1 < WING_START ? -0.25 : WING_X + (y1 - WING_START);
    for (let k = 0; k < 36; k++) {
      const x = 11.25 - TILE * (k + (i % 2 ? 0.5 : 1));
      if (x > edge) big.push(line(M(x, y0), M(x, y1)));
    }
  }
  for (let i = 1; i <= 8; i++) {
    const d = i * COURSE;
    side.push(line(W(WING_X + d, WING_START + d), W(WING_X + d, 10.25)));
    far.push(line(W(WING_X - d, WING_START + d), W(WING_X - d, 10.25)));
  }
  for (let i = 0; i <= 8; i++) {
    const d0 = i * COURSE;
    const d1 = Math.min(d0 + COURSE, 2.6);
    for (let k = 0; k < 18; k++) {
      const y = 10.25 - TILE * (k + (i % 2 ? 0.5 : 1));
      if (y > WING_START + d1) side.push(line(W(WING_X + d0, y), W(WING_X + d1, y)));
    }
  }
  return { big: big.join(""), side: side.join(""), far: far.join("") };
}

/** One straight run of scaffolding: poles, rails and boards. */
export function scaffold(
  x: [number, number],
  y: [number, number],
  bays: [number, number],
  decks: number[],
  top: number,
  /** Where a pole stands: the ground, or the roof under it. */
  foot: (y: number) => number = () => 0,
) {
  const poles: string[] = [];
  const boards: string[] = [];
  const xs = Array.from({ length: bays[0] + 1 }, (_, i) => x[0] + ((x[1] - x[0]) * i) / bays[0]);
  const ys = Array.from({ length: bays[1] + 1 }, (_, i) => y[0] + ((y[1] - y[0]) * i) / bays[1]);
  for (const a of xs) for (const b of ys) poles.push(line([a, b, foot(b)], [a, b, top]));
  for (const z of decks) {
    boards.push(face([x[0], y[0], z], [x[1], y[0], z], [x[1], y[1], z], [x[0], y[1], z]));
    boards.push(
      face([x[0], y[1], z], [x[1], y[1], z], [x[1], y[1], z - 0.12], [x[0], y[1], z - 0.12]),
      face([x[1], y[0], z], [x[1], y[1], z], [x[1], y[1], z - 0.12], [x[1], y[0], z - 0.12]),
    );
    for (const up of [0.5, 1]) {
      poles.push(line([x[0], y[1], z + up], [x[1], y[1], z + up], [x[1], y[0], z + up]));
    }
  }
  return { poles: poles.join(""), boards: boards.join("") };
}
