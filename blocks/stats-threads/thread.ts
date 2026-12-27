/* String art figures. Every sign is a set of strokes, every stroke two rows of nails, and one thread
 * runs over all of them. Units: a figure is 100 high, whatever its size on the board. */

export type Nail = { x: number; y: number };
/** The thread of one sign: the nails it owns, and the order in which the thread visits them. */
export type Sign = { char: string; nails: Nail[]; walk: number[]; width: number };
/** One number on the board. `path` is the whole thread; `from[i]` is the first step of sign i. */
export type Figure = { text: string; signs: Sign[]; path: Nail[]; from: number[]; width: number };

/** Which way the two rows of nails lie from each other; without it, square to the stroke. */
type Cut = "level" | "upright";
type Stroke = { at: (t: number) => Nail; length: number; loop?: boolean; wide?: number; cut?: Cut };

const HALF = 8.6;
const LEFT = HALF;
const RIGHT = 44 - HALF;
const TOP = HALF;
const BOTTOM = 100 - HALF;

/** `cut` keeps the ends of a slanted stroke flat. */
const line = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  wide?: number,
  cut?: Cut,
): Stroke => ({
  at: (t) => ({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }),
  length: Math.hypot(x2 - x1, y2 - y1),
  wide,
  cut,
});

/** A quarter-turn based arc: centre, radii, start and end in degrees (0 = right, 90 = down). */
const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number): Stroke => ({
  at: (t) => {
    const r = ((a + (b - a) * t) * Math.PI) / 180;
    return { x: cx + rx * Math.cos(r), y: cy + ry * Math.sin(r) };
  },
  length:
    (Math.abs(b - a) / 360) * Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))),
});

/** Several pieces that flow into each other become one stroke. */
function join(pieces: Stroke[], loop = false): Stroke {
  const length = pieces.reduce((sum, p) => sum + p.length, 0);
  return {
    length,
    loop,
    at: (t) => {
      let left = (((t % 1) + 1) % 1) * length;
      if (t === 1 && !loop) return pieces[pieces.length - 1].at(1);
      for (const p of pieces) {
        if (left <= p.length) return p.at(left / p.length);
        left -= p.length;
      }
      return pieces[pieces.length - 1].at(1);
    },
  };
}

const MID = (LEFT + RIGHT) / 2;
const R = (RIGHT - LEFT) / 2;
/** A loop with straight sides: the 0, the bowls of 6, 8 and 9. `start` is where the thread begins. */
const ring = (top: number, bottom: number, start = 0): Stroke => {
  const loop = join(
    [
      arc(MID, bottom - R, R, R, 90, 180),
      line(LEFT, bottom - R, LEFT, top + R),
      arc(MID, top + R, R, R, 180, 360),
      line(RIGHT, top + R, RIGHT, bottom - R),
      arc(MID, bottom - R, R, R, 0, 90),
    ].filter((p) => p.length > 0.01),
    true,
  );
  return { ...loop, at: (t) => loop.at(t + start) };
};

const shapes: Record<string, { width: number; strokes: Stroke[] }> = {
  "0": { width: 44, strokes: [ring(TOP, BOTTOM)] },
  "1": { width: 30, strokes: [line(0, 25, 12.8, 9, 8.6, "upright"), line(21.4, 0, 21.4, 100)] },
  "2": {
    width: 44,
    strokes: [
      join([
        line(LEFT, 32, LEFT, TOP + R),
        arc(MID, TOP + R, R, R, 180, 360),
        arc(RIGHT - 40, TOP + R, 40, 32, 0, 42),
        line(RIGHT - 40 + 40 * Math.cos(0.733), TOP + R + 32 * Math.sin(0.733), LEFT + 1, 83),
      ]),
      line(0, BOTTOM, 44, BOTTOM),
    ],
  },
  "3": {
    width: 44,
    strokes: [
      join([
        arc(MID, 34, R, 14.6, 90, 0),
        line(RIGHT, 34, RIGHT, TOP + R),
        arc(MID, TOP + R, R, R, 360, 180),
        line(LEFT, TOP + R, LEFT, 30),
      ]),
      join([
        arc(MID, 63.4, R, 14.6, 270, 360),
        line(RIGHT, 63.4, RIGHT, BOTTOM - R),
        arc(MID, BOTTOM - R, R, R, 0, 180),
        line(LEFT, BOTTOM - R, LEFT, 69),
      ]),
    ],
  },
  "4": {
    width: 48,
    strokes: [line(26, 0, 9, 64, 9, "level"), line(0, 71.5, 48, 71.5, 8), line(33, 38, 33, 100)],
  },
  "5": {
    width: 44,
    strokes: [
      line(42, TOP, 3, TOP),
      line(LEFT + 1, 12, LEFT, 54),
      join([
        arc(MID, 36 + R + 2, R, R, 205, 360),
        line(RIGHT, 38 + R, RIGHT, BOTTOM - R),
        arc(MID, BOTTOM - R, R, R, 0, 180),
        line(LEFT, BOTTOM - R, LEFT, 70),
      ]),
    ],
  },
  "6": {
    width: 44,
    strokes: [
      join([
        line(RIGHT, 31, RIGHT, TOP + R),
        arc(MID, TOP + R, R, R, 360, 180),
        line(LEFT, TOP + R, LEFT, 52),
      ]),
      ring(39, BOTTOM, 0.36),
    ],
  },
  "7": { width: 42, strokes: [line(0, TOP, 42, TOP), line(33, 17, 15, 100, 9, "level")] },
  "8": { width: 44, strokes: [ring(TOP, 49.6), ring(48, BOTTOM, 0.5)] },
  "9": {
    width: 44,
    strokes: [
      ring(TOP, 61),
      join([
        line(RIGHT, 38, RIGHT, BOTTOM - R),
        arc(MID, BOTTOM - R, R, R, 0, 180),
        line(LEFT, BOTTOM - R, LEFT, 69),
      ]),
    ],
  },
  ",": { width: 16, strokes: [line(9, 85, 6.6, 107, 6.4, "level")] },
  ".": { width: 16, strokes: [line(8, 84, 8, 100, 7.6)] },
  "£": {
    width: 46,
    strokes: [
      join([
        line(RIGHT + 2, 31, RIGHT + 2, TOP + R),
        arc(MID + 2, TOP + R, R, R, 360, 180),
        line(LEFT + 2, TOP + R, LEFT + 2, 84),
      ]),
      line(0, 53, 34, 53, 6),
      line(0, BOTTOM, 46, BOTTOM),
    ],
  },
};

export const GAP = 7;

function makeSign(char: string, pitch: number): Sign {
  const shape = shapes[char];
  const nails: Nail[] = [];
  const walk: number[] = [];
  for (const stroke of shape.strokes) {
    const half = stroke.wide ?? HALF;
    const count = Math.max(4, Math.round(stroke.length / pitch) + (stroke.loop ? 0 : 1));
    const base = nails.length;
    for (let i = 0; i < count; i++) {
      const t = i / (stroke.loop ? count : count - 1);
      const p = stroke.at(t);
      const a = stroke.at(stroke.loop ? t - 0.004 : Math.max(0, t - 0.004));
      const b = stroke.at(stroke.loop ? t + 0.004 : Math.min(1, t + 0.004));
      const size = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = stroke.cut === "level" ? half : stroke.cut ? 0 : (-(b.y - a.y) / size) * half;
      const ny = stroke.cut === "upright" ? half : stroke.cut ? 0 : ((b.x - a.x) / size) * half;
      nails.push({ x: p.x + nx, y: p.y + ny }, { x: p.x - nx, y: p.y - ny });
    }
    const near = (i: number) => base + (((i % count) + count) % count) * 2;
    const other = (i: number) => near(i) + 1;
    const on = (i: number) => (stroke.loop ? i : Math.max(0, Math.min(count - 1, i)));
    const skip = Math.max(2, Math.round((half * 2.15) / pitch));
    /* Out with one slant, back with the other, then once round the edge. */
    const first = stroke.loop ? 0 : -skip;
    for (let i = first; i < count; i++) walk.push(near(on(i)), other(on(i + skip)));
    for (let i = count - 1; i >= first; i--) walk.push(other(on(i)), near(on(i + skip)));
    for (let i = 0; i < count; i++) walk.push(near(i));
    if (stroke.loop) walk.push(near(0));
    for (let i = stroke.loop ? count : count - 1; i >= 0; i--) walk.push(other(i));
    /* A loop goes on along its rim to the bottom, so that no thread crosses the counter. */
    if (stroke.loop) {
      let i = 0;
      while (nails[other(i - 1)].y > nails[other(i)].y) walk.push(other(--i));
      let j = 0;
      while (i === 0 && nails[other(j + 1)].y > nails[other(j)].y) walk.push(other(++j));
    }
  }
  /* The loose end always leaves from the lowest nail, and gets there along the rim. */
  let low = 0;
  nails.forEach((n, i) => {
    if (n.y - nails[low].y > 0.01 || (n.y > nails[low].y - 0.01 && n.x > nails[low].x)) low = i;
  });
  const last = shape.strokes[shape.strokes.length - 1];
  if (!last.loop) {
    const start = walk[walk.length - 1];
    const row = low % 2 === start % 2 ? start : start - 1;
    for (let i = row; i < low; i += 2) walk.push(i);
  }
  walk.push(low);
  return { char, nails, walk: walk.filter((n, i) => n !== walk[i - 1]), width: shape.width };
}

const made = new Map<string, Sign>();
const signOf = (char: string, pitch: number) => {
  const key = char + pitch;
  const sign = made.get(key) ?? makeSign(char, pitch);
  made.set(key, sign);
  return sign;
};

export function figure(text: string, pitch: number): Figure {
  const signs: Sign[] = [];
  const path: Nail[] = [];
  const from: number[] = [];
  let x = 0;
  for (const char of text) {
    const plain = signOf(char, pitch);
    const nails = plain.nails.map((n) => ({ x: n.x + x, y: n.y }));
    signs.push({ ...plain, nails });
    from.push(path.length);
    for (const n of plain.walk) path.push(nails[n]);
    x += plain.width + GAP;
  }
  return { text, signs, path, from, width: x - GAP };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
/** How far the loose end hangs down from the last nail. */
export const TAIL = 12;
export const threadPath = (f: Figure) =>
  `M${f.path.map((n) => `${r1(n.x)} ${r1(n.y)}`).join("L")}v${TAIL}`;
export const nailPath = (f: Figure) =>
  f.signs.flatMap((s) => s.nails.map((n) => `M${r1(n.x)} ${r1(n.y)}h0`)).join("");
