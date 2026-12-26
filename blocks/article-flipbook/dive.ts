/*
 * The forty-eight drawings. A small jointed figure is posed by hand at key pages; the pages in
 * between follow. In the air the centre of the body flies along a true parabola, whatever the arms
 * and legs do. The result is a list of paths, so SVG and canvas can both draw it.
 */

export const PAGES = 48;
export const W = 1000;
export const H = 780;
export const WATER = 582;
/** The page the book rests on: open in the air, just after the top of the jump. */
export const REST = 15;

export type Tone = "ink" | "hot" | "suit" | "paper";
export type Shape = { d: string; tone: Tone };
type P = [number, number];

const BOARD = 414;
/** Size of the figure: every length and thickness of the body goes through it. */
const B = 1.34;
const TIP = 318;
const SPOT = 640;
const OFF = 12;
const IN = 31;

/* page, lean, neck, hip, knee, point of the foot, shoulder, elbow, other shoulder */
const pose: number[][] = [
  [0, 3, 0, 2, 2, 0, 6, 8, 2],
  [3, -3, -6, 0, 0, 0, 120, 6, 116],
  [5, -4, -8, 0, 0, 24, 172, 4, 168],
  [8, 30, -20, 88, 100, 6, -46, 6, -52],
  [10, 14, -8, 30, 36, 40, 90, 8, 84],
  [12, 14, -6, -4, 2, 82, 158, 4, 150],
  [14, 34, -14, -10, 4, 88, 142, 0, 134],
  [16, 66, -26, -16, 4, 90, 156, -4, 142],
  [18, 118, 14, 62, 62, 80, 92, 34, 88],
  [20, 196, 30, 136, 136, 70, 78, 62, 74],
  [23, 338, 30, 138, 138, 70, 78, 62, 74],
  [26, 456, 14, 102, 78, 80, 112, 26, 108],
  [28, 510, 2, 40, 14, 88, 164, 6, 160],
  [30, 534, 0, 6, 0, 90, 180, 0, 177],
  [33, 540, 0, 0, 0, 90, 180, 0, 177],
  [35, 520, -10, -8, 8, 90, 176, 0, 170],
  [38, 462, -14, -10, 22, 88, 160, 4, 150],
  [41, 420, -12, 24, 58, 80, 84, 22, 64],
  [44, 372, -4, 8, 20, 76, 24, 16, 60],
  [47, 362, 4, 22, 34, 60, 52, 30, 158],
];

/* page, centre of the body x and y, once the water has it */
const under: number[][] = [
  [IN, 0, 0],
  [33, 648, 492],
  [35, 676, 596],
  [38, 740, 676],
  [41, 806, 688],
  [44, 836, 670],
  [47, 842, 662],
];

/** Smooth curve through the keys (Catmull-Rom, uneven steps). */
function along(keys: number[][], page: number, channel: number) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= page) i++;
  const [a, b] = [keys[i], keys[i + 1]];
  const span = b[0] - a[0];
  const t = Math.min(1, Math.max(0, (page - a[0]) / span));
  const slope = (j: number) => {
    const l = keys[Math.max(0, j - 1)];
    const r = keys[Math.min(keys.length - 1, j + 1)];
    return r === l ? 0 : (r[channel] - l[channel]) / (r[0] - l[0]);
  };
  const m0 = slope(i) * span;
  const m1 = slope(i + 1) * span;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * a[channel] +
    (t3 - 2 * t2 + t) * m0 +
    (3 * t2 - 2 * t3) * b[channel] +
    (t3 - t2) * m1
  );
}

/** A steady little unevenness, the same on every visit: the hand never draws a line twice. */
export function hand(page: number, k: number) {
  const v = Math.sin(page * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v) - 0.5;
}

const n = (v: number) => v.toFixed(1);
const dir = (deg: number, long: number): P => {
  const a = (deg * Math.PI) / 180;
  return [Math.sin(a) * long, -Math.cos(a) * long];
};
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

/** A limb: two round ends of different size and the straight sides between them. */
function limb(a: P, b: P, thickA: number, thickB: number) {
  const ra = thickA * B * 1.08;
  const rb = thickB * B * 1.08;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const long = Math.hypot(dx, dy) || 1;
  const turn = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / long)));
  const at = Math.atan2(dy, dx);
  const on = (c: P, r: number, angle: number) =>
    `${n(c[0] + Math.cos(angle) * r)} ${n(c[1] + Math.sin(angle) * r)}`;
  return `M${on(a, ra, at + turn)}A${n(ra)} ${n(ra)} 0 1 1 ${on(a, ra, at - turn)}L${on(b, rb, at - turn)}A${n(rb)} ${n(rb)} 0 0 1 ${on(b, rb, at + turn)}Z`;
}

const dot = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-r * 2)} 0Z`;

const boardDip = (page: number) => {
  if (page <= 5) return 3;
  if (page <= 8) return 3 + 25 * Math.sin(((page - 5) / 3) * (Math.PI / 2));
  if (page <= OFF) return 28 * Math.cos(((page - 8) / (OFF - 8)) * (Math.PI / 2));
  const t = page - OFF;
  return -20 * Math.sin(t * 1.35) * Math.exp(-t * 0.17);
};

const rise = 21;
const pull = 3;
const drift = 16.2;

type Joints = Record<
  | "centre"
  | "hip"
  | "chest"
  | "head"
  | "knee"
  | "heel"
  | "toe"
  | "elbow"
  | "wrist"
  | "elbow2"
  | "wrist2",
  P
> & { lean: number; neck: number };

let leave: P | null = null;
/** The parabola, from the place where the feet let go of the board. */
function flight(page: number): P {
  leave ??= joints(OFF).centre;
  const t = page - OFF;
  return [leave[0] + drift * t, leave[1] - rise * t + (pull * t * t) / 2];
}

function joints(page: number): Joints {
  const [lean, neck, hip, knee, point, sh, el, sh2] = [1, 2, 3, 4, 5, 6, 7, 8].map((c) =>
    along(pose, page, c),
  );
  const o: P = [0, 0];
  const chest = add(o, dir(lean, 70 * B));
  const thigh = lean + 180 - hip;
  const shin = thigh + knee;
  const k = add(o, dir(thigh, 58 * B));
  const heel = add(k, dir(shin, 56 * B));
  const toe = add(heel, dir(shin - 90 + point, 24 * B));
  const arm = lean + 180 - sh;
  const arm2 = lean + 180 - sh2;
  const elbow = add(chest, dir(arm, 40 * B));
  const wrist = add(elbow, dir(arm - el, 48 * B));
  const elbow2 = add(chest, dir(arm2, 40 * B));
  const wrist2 = add(elbow2, dir(arm2 - el, 48 * B));
  const head = add(chest, dir(lean + neck, 33 * B));
  const all: Joints = {
    centre: o,
    hip: o,
    chest,
    head,
    knee: k,
    heel,
    toe,
    elbow,
    wrist,
    elbow2,
    wrist2,
    lean,
    neck,
  };

  const mass: [P, number][] = [
    [o, 0.3],
    [chest, 0.28],
    [head, 0.08],
    [k, 0.18],
    [heel, 0.08],
    [elbow, 0.05],
    [wrist, 0.03],
  ];
  const centre: P = [
    mass.reduce((v, [p, m]) => v + p[0] * m, 0),
    mass.reduce((v, [p, m]) => v + p[1] * m, 0),
  ];
  const place = (c: P): P => [c[0] - centre[0], c[1] - centre[1]];
  let move: P;
  if (page <= OFF) move = [TIP - 14 - toe[0], BOARD - 9 + boardDip(page) - toe[1]];
  else if (page <= IN) move = place(flight(page));
  else {
    const [x, y] = flight(IN);
    under[0] = [IN, x, y];
    move = place([along(under, page, 1), along(under, page, 2)]);
  }
  for (const key of Object.keys(all) as (keyof Joints)[]) {
    const p = all[key];
    if (Array.isArray(p)) (all as Record<string, unknown>)[key] = add(p, move);
  }
  all.centre = add(centre, move);
  return all;
}

/** Where the middle of the body is on a page, for the figure about spacing. */
export const middle = (page: number): P => joints(page).centre;

export function diver(page: number): Shape[] {
  const j = joints(page);
  const w = (k: number) => 1 + hand(page, k) * 0.07;
  const ink: string[] = [
    limb(j.chest, j.elbow2, 8.5, 7),
    limb(j.elbow2, j.wrist2, 7, 4.5),
    limb(j.chest, j.hip, 18 * w(1), 15 * w(2)),
    limb(j.hip, j.knee, 15.5 * w(3), 10.5),
    limb(j.knee, j.heel, 10.5 * w(4), 6),
    limb(j.heel, j.toe, 6.5, 3.5),
    limb(j.chest, j.head, 8, 8),
    dot(j.head[0], j.head[1], 17 * B),
  ];
  const mid: P = [
    j.hip[0] + (j.chest[0] - j.hip[0]) * 0.62,
    j.hip[1] + (j.chest[1] - j.hip[1]) * 0.62,
  ];
  const up = j.lean + j.neck - 14;
  const r = 18.5 * B;
  const a = add(j.head, dir(up - 98, r));
  const b = add(j.head, dir(up + 82, r));
  return [
    { d: ink.join(""), tone: "ink" },
    { d: limb(j.hip, mid, 16.5, 16.5), tone: "suit" },
    {
      d: limb(j.chest, j.elbow, 9 * w(5), 7) + limb(j.elbow, j.wrist, 7, 4.5),
      tone: "ink",
    },
    { d: `M${n(a[0])} ${n(a[1])}A${n(r)} ${n(r)} 0 0 1 ${n(b[0])} ${n(b[1])}Z`, tone: "suit" },
  ];
}

/** Height of the water at a place; the fan of page edges shows it at the far right. */
export function level(page: number, x: number) {
  const age = page - IN;
  let y = WATER + Math.sin(x / 66 + page * 0.7) * 3.2 + Math.sin(x / 151 - page * 0.42) * 4;
  if (age >= 0) {
    const d = Math.abs(x - SPOT);
    const front = age * 34;
    y += 40 * Math.exp(-((d / 40) ** 2)) * Math.cos(age * 0.9) * Math.exp(-age * 0.26);
    y -= 26 * Math.exp(-(((d - front) / 46) ** 2)) * Math.exp(-age * 0.12);
  }
  return y;
}

function water(page: number): Shape[] {
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 25)
    d += `L${x} ${n(level(page, x) + (x % 1000 ? hand(page, x) * 1.6 : 0))}`;
  return [{ d: `${d}L${W} ${H}Z`, tone: "hot" }];
}

function splash(page: number): Shape[] {
  const age = page - IN + 0.6;
  if (age < 0 || age > 13) return [];
  const parts: Shape[] = [];
  let d = "";
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1;
    const vx = side * (3 + ((i * 7) % 11) * 1.25);
    const vy = 26 + Math.abs(hand(11, i)) * 44;
    const x = SPOT + side * 8 + vx * age;
    const y = WATER - vy * age + 2.9 * age * age;
    const r = (5 + Math.abs(hand(13, i)) * 21) * (1 - age / 22);
    if (y < WATER + 6) d += dot(x, y, r);
  }
  /* Two sheets of water that stand up beside the body. */
  if (d) parts.push({ d, tone: "hot" });
  const tall = 205 * Math.sin(Math.min(1, age / 7.5) * Math.PI) ** 0.8;
  if (age < 7.5)
    for (const side of [-1, 1]) {
      const foot = SPOT + side * 12;
      const out = foot + side * (34 + age * 15);
      parts.push({
        tone: "hot",
        d: `M${n(foot)} ${WATER + 14}Q${n(foot + side * 4)} ${n(WATER - tall * 0.6)} ${n(out)} ${n(WATER - tall)}Q${n(foot + side * 56)} ${n(WATER - tall * 0.42)} ${n(foot + side * 82)} ${WATER + 14}Z`,
      });
    }
  return parts;
}

function bubbles(page: number): Shape[] {
  const age = page - IN - 1;
  if (age < 0) return [];
  let d = "";
  for (let i = 0; i < 16; i++) {
    const born = i * 0.62;
    const t = age - born;
    if (t < 0) continue;
    const from = Math.min(47, IN + 1 + born);
    const [x, y0] = middle(from);
    const y = Math.max(y0, WATER + 30) - t * (5 + Math.abs(hand(3, i)) * 9);
    if (y > WATER + 16) d += dot(x + hand(5, i) * 60, y, 3 + Math.abs(hand(9, i)) * 10);
  }
  return d ? [{ d, tone: "paper" }] : [];
}

function board(page: number): Shape[] {
  const dip = boardDip(page);
  const y = BOARD;
  const bend = (off: number) =>
    `L176 ${n(y + off)}Q${n((176 + TIP) / 2 + 20)} ${n(y + off + dip * 0.24)} ${TIP} ${n(y + off * 0.72 + dip)}`;
  const back = `L${TIP} ${n(y + 9 + dip)}Q${n((176 + TIP) / 2 + 20)} ${n(y + 13 + dip * 0.24)} 176 ${y + 13}L0 ${y + 13}Z`;
  return [
    { d: `M0 ${y}${bend(0)}${back}`, tone: "ink" },
    {
      d: `M64 ${y + 10}L104 ${y + 10}L104 ${n(level(page, 84) + 4)}L64 ${n(level(page, 84) + 4)}ZM150 ${y + 10}L190 ${y + 10}L176 ${y + 34}L164 ${y + 34}ZM100 ${y + 34}L176 ${y + 34}L176 ${y + 46}L100 ${y + 46}Z`,
      tone: "ink",
    },
  ];
}

export function drawing(page: number): Shape[] {
  return [...board(page), ...splash(page), ...water(page), ...bubbles(page), ...diver(page)];
}
