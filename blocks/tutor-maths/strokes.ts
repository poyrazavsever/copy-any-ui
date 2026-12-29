/**
 * The way a hand moves through each Kalam character: one list of points per pen stroke, in hundredths
 * of an em, baseline at 0. A wide brush along these points uncovers the real letter.
 */
type Glyph = { advance: number; strokes: number[][] };

export const GLYPHS: Record<string, Glyph> = {
  "0": {
    advance: 50,
    strokes: [[34, -68, 13, -39, 9, -18, 20, -5, 37, -28, 44, -53, 40, -67, 32, -67]],
  },
  "1": { advance: 31.4, strokes: [[22, -68, 19, -40, 11, -4]] },
  "2": {
    advance: 58.1,
    strokes: [[20, -58, 33, -67, 45, -58, 39, -39, 18, -18, 8, -8, 22, -8, 48, -12]],
  },
  "3": {
    advance: 57.1,
    strokes: [[20, -60, 37, -67, 49, -58, 39, -42, 22, -35, 41, -32, 48, -22, 33, -8, 6, -4]],
  },
  "4": {
    advance: 55.1,
    strokes: [
      [33, -69, 18, -49, 12, -32, 22, -25, 43, -30],
      [47, -50, 43, -26, 36, -1],
    ],
  },
  "5": {
    advance: 53.7,
    strokes: [
      [27, -67, 21, -51, 27, -41, 39, -32, 40, -20, 22, -5, 5, -16],
      [27, -67, 56, -68],
    ],
  },
  "6": {
    advance: 55.6,
    strokes: [[43, -68, 23, -45, 11, -24, 16, -8, 25, -6, 43, -16, 43, -30, 22, -38]],
  },
  "7": { advance: 46.1, strokes: [[14, -66, 43, -67, 43, -58, 27, -30, 14, -5]] },
  "8": {
    advance: 60.2,
    strokes: [
      [
        25, -62, 45, -69, 56, -60, 41, -39, 20, -20, 14, -10, 25, -5, 45, -14, 45, -28, 29, -45, 12,
        -58,
      ],
    ],
  },
  "9": {
    advance: 48.8,
    strokes: [[41, -57, 32, -68, 18, -57, 11, -39, 22, -32, 43, -51, 37, -28, 31, -3]],
  },
  x: {
    advance: 42.7,
    strokes: [
      [10, -48, 22, -26, 34, -4],
      [42, -48, 22, -24, 2, -5],
    ],
  },
  "+": {
    advance: 60,
    strokes: [
      [7, -32, 59, -36],
      [35, -55, 28, -8],
    ],
  },
  "=": {
    advance: 63.1,
    strokes: [
      [11, -41, 58, -46],
      [8, -22, 55, -28],
    ],
  },
  "(": { advance: 48.5, strokes: [[52, -83, 23, -58, 13, -28, 22, -3, 43, 8]] },
  ")": { advance: 44, strokes: [[21, -82, 37, -62, 35, -35, 18, -7, -2, 7]] },
};

const SPACE = 14;
const AROUND_EQUALS = 20;
const SPEED = 0.78; // hundredths of an em per millisecond
const LIFT = 34; // milliseconds between two strokes

/** A smooth curve through the points (Catmull-Rom as cubic Bezier). */
export function curve(points: number[]) {
  const at = (i: number) => {
    const k = Math.min(Math.max(i, 0), points.length / 2 - 1);
    return [points[k * 2], points[k * 2 + 1]];
  };
  let d = `M${points[0]} ${points[1]}`;
  for (let i = 0; i < points.length / 2 - 1; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const p = [
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (e[0] - b[0]) / 6,
      c[1] - (e[1] - b[1]) / 6,
      c[0],
      c[1],
    ];
    d += `C${p.map((v) => Math.round(v * 10) / 10).join(" ")}`;
  }
  return d;
}

function lengthOf(points: number[]) {
  let sum = 0;
  for (let i = 2; i < points.length; i += 2)
    sum += Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
  return sum;
}

const widthOf = (text: string) =>
  [...text].reduce((sum, c) => sum + (c === " " ? SPACE : GLYPHS[c].advance), 0);

export type Stroke = { d: string; delay: number; duration: number };
export type Placed = { id: string; char: string; x: number; strokes: Stroke[] };

/** Places a line with its equals sign on x = 0, and plans when each stroke is written. */
export function writeLine(text: string) {
  const [left, right] = text.split(" = ");
  const half = GLYPHS["="].advance / 2;
  let clock = 0;
  const glyphs: Placed[] = [];
  const put = (part: string, from: number) => {
    let x = from;
    for (const char of part) {
      if (char === " ") {
        x += SPACE;
        continue;
      }
      const strokes = GLYPHS[char].strokes.map((points) => {
        const duration = Math.round(lengthOf(points) / SPEED);
        const stroke = { d: curve(points), delay: clock, duration };
        clock += duration + LIFT;
        return stroke;
      });
      glyphs.push({ id: `${char}${Math.round(x)}`, char, x: Math.round(x * 10) / 10, strokes });
      x += GLYPHS[char].advance;
    }
  };
  put(left, -half - AROUND_EQUALS - widthOf(left));
  const equalsAt = clock;
  put("=", -half);
  put(right, half + AROUND_EQUALS);
  return { glyphs, equalsAt, total: clock };
}
