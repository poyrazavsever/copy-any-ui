/* The ride itself: roof, deck and drum turned on a lathe, scallops, poles and bulbs. */
import { STRIDE } from "./carve";

export const SEATS = 8;
/** Distance of the poles from the middle, and the heights everything hangs on. */
export const ORBIT = 2.32;
export const ROOF = 3.12;
export const GROUND = -0.46;
export const SCALLOPS = 24;
const EDGE = 3.28;

export type Shape = { data: Float32Array; index: Uint32Array };
type Point = [radius: number, height: number, tone: number, open?: number];

/** Paints that the shader draws by itself, after the six paints of the animals. */
export const TONE = { deck: 10, roof: 11, ceiling: 12, drum: 13, scallop: 14, side: 15 } as const;
const [RED, GOLD, CREAM] = [2, 6, 4];

function turned(lines: Point[][], around: number): Shape {
  const data: number[] = [];
  const index: number[] = [];
  for (const line of lines) {
    const flat = line.slice(1).map(([r, y], i) => {
      const l = Math.hypot(r - line[i][0], y - line[i][1]) || 1;
      return [(y - line[i][1]) / l, -(r - line[i][0]) / l];
    });
    /* Round where the line bends softly, sharp where it folds. */
    const soft = (i: number, other: number) => {
      const [n, m] = [flat[i], flat[other] ?? flat[i]];
      if (n[0] * m[0] + n[1] * m[1] < 0.75) return n;
      const l = Math.hypot(n[0] + m[0], n[1] + m[1]);
      return [(n[0] + m[0]) / l, (n[1] + m[1]) / l];
    };
    for (let i = 0; i < flat.length; i++) {
      const [r0, y0, tone, open0 = 1] = line[i];
      const [r1, y1, , open1 = 1] = line[i + 1];
      const n0 = soft(i, i - 1);
      const n1 = soft(i, i + 1);
      const base = data.length / STRIDE;
      for (let a = 0; a <= around; a++) {
        const t = (a / around) * Math.PI * 2;
        const [s, c] = [Math.sin(t), Math.cos(t)];
        data.push(s * r0, y0, c * r0, s * n0[0], n0[1], c * n0[0], tone, open0);
        data.push(s * r1, y1, c * r1, s * n1[0], n1[1], c * n1[0], tone, open1);
        if (a < around) {
          const q = base + a * 2;
          index.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
      }
    }
  }
  return { data: new Float32Array(data), index: new Uint32Array(index) };
}

const arc = (
  r: number,
  y: number,
  size: number,
  tone: number,
  from: number,
  to: number,
  n = 7,
): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [r + Math.cos(a) * size, y + Math.sin(a) * size, tone];
  });

function scallops(): Shape {
  const data: number[] = [];
  const index: number[] = [];
  const [us, vs] = [14, 6];
  for (let j = 0; j < SCALLOPS; j++) {
    const base = data.length / STRIDE;
    for (let v = 0; v <= vs; v++)
      for (let u = 0; u <= us; u++) {
        const x = u / us;
        const a = ((j + x) / SCALLOPS) * Math.PI * 2;
        const deep = 0.13 + 0.29 * Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2));
        const down = v / vs;
        const r = EDGE + 0.03 + 0.05 * Math.sin(x * Math.PI) * down - 0.05 * down * down;
        /* The cloth is a little rounded from side to side. */
        const n = a + (x - 0.5) * 0.5;
        data.push(Math.sin(a) * r, ROOF + 0.05 - deep * down, Math.cos(a) * r);
        data.push(Math.sin(n) * 0.98, -0.2 * down, Math.cos(n) * 0.98);
        data.push(TONE.scallop + (j % 2) * 0.5 + down * 0.45, 1);
      }
    for (let v = 0; v < vs; v++)
      for (let u = 0; u < us; u++) {
        const q = base + v * (us + 1) + u;
        index.push(q, q + 1, q + us + 1, q + 1, q + us + 2, q + us + 1);
      }
  }
  return { data: new Float32Array(data), index: new Uint32Array(index) };
}

/** Everything that turns and never changes. */
export function rideShapes(): Shape[] {
  const roof: Point[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    roof.push([EDGE * (1 - t) + 0.2 * t, ROOF + 0.17 + 1.5 * t ** 1.45, TONE.roof]);
  }
  return [
    turned(
      [
        /* the deck and its two steps */
        [
          [0.9, 0, TONE.deck, 0.35],
          [1.25, 0, TONE.deck, 0.8],
          [3.1, 0, TONE.deck],
        ].reverse() as Point[],
        arc(3.1, -0.05, 0.05, GOLD, 0, Math.PI / 2, 5),
        [
          [3.13, -0.29, TONE.side, 0.75],
          [3.13, -0.05, TONE.side],
        ],
        arc(3.36, -0.31, 0.03, CREAM, 0, Math.PI / 2, 4),
        [
          [3.39, -0.31, CREAM],
          [3.12, -0.28, CREAM, 0.6],
        ],
        [
          [3.39, GROUND, RED, 0.45],
          [3.39, -0.31, RED],
        ],
        /* the drum in the middle */
        [
          [0.95, 0, GOLD, 0.6],
          [0.95, 0.1, GOLD],
          [0.86, 0.13, GOLD],
        ],
        [
          [0.86, 0.13, TONE.drum, 0.7],
          [0.86, 0.7, TONE.drum],
          [0.86, 2.4, TONE.drum],
          [0.86, 2.62, TONE.drum, 0.8],
        ],
        [
          [0.86, 2.62, GOLD],
          [0.98, 2.68, GOLD],
          [0.98, 2.74, GOLD],
        ],
        [
          [0.98, 2.74, RED],
          [1.12, 2.92, RED, 0.9],
          [1.5, ROOF, RED, 0.7],
        ],
        /* the ceiling is seen from below */
        [
          [1.2, ROOF, TONE.ceiling, 0.8],
          [EDGE, ROOF, TONE.ceiling],
        ],
        arc(EDGE, ROOF + 0.085, 0.085, GOLD, -Math.PI / 2, Math.PI / 2, 9),
        roof,
        arc(0, ROOF + 1.86, 0.24, GOLD, -Math.PI / 2, Math.PI / 2, 12),
        [
          [0.2, ROOF + 1.62, RED],
          [0.12, ROOF + 1.72, RED],
        ],
      ],
      120,
    ),
    scallops(),
  ];
}

/** One pole; its twist is painted by the shader. */
export const poleShape = () =>
  turned(
    [
      [
        [0.036, 0, 7],
        [0.036, ROOF, 7],
      ],
      [
        [0.1, 0, GOLD],
        [0.07, 0.05, GOLD],
        [0.036, 0.07, GOLD],
      ],
      [
        [0.036, ROOF - 0.1, GOLD],
        [0.1, ROOF, GOLD],
      ],
    ],
    14,
  );

/** What waits on a pole without a player: a round seat on a brass collar. */
export const seatShape = () =>
  turned(
    [
      [[0, -0.09, CREAM], ...arc(0.22, -0.02, 0.07, CREAM, -Math.PI / 2, 0, 6)],
      [...arc(0.22, -0.02, 0.09, RED, 0, Math.PI / 2, 7), [0.036, 0.075, RED]],
      [
        [0.08, 0.07, GOLD],
        [0.07, 0.13, GOLD],
        [0.036, 0.15, GOLD],
      ],
    ],
    30,
  );

export const beadShape = () => turned([arc(0, 0, 1, GOLD, -Math.PI / 2, Math.PI / 2, 8)], 12);

/** Where the bulbs sit: x, y, z, and the part of the round (0..1) they belong to. */
export function bulbs(): Float32Array {
  const out: number[] = [];
  const ring = (n: number, r: number, y: number, shift = 0) => {
    for (let i = 0; i < n; i++) {
      const a = (i + shift) / n;
      out.push(Math.sin(a * Math.PI * 2) * r, y, Math.cos(a * Math.PI * 2) * r, a % 1);
    }
  };
  ring(SCALLOPS * 2, EDGE + 0.1, ROOF + 0.085);
  ring(SCALLOPS, 3.15, -0.17, 0.5);
  ring(16, 1.06, 2.83);
  return new Float32Array(out);
}
