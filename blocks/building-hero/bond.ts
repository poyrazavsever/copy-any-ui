/**
 * The brickwork. One unit is 5 mm, so a brick with its joint is 45 long and 15 high
 * (225 x 75 mm), a header is 22.5 and a closer 11.25. y runs up from the ground as minus.
 */
import type { JobId } from "./jobs";

export const COURSE = 15;
const LONG = 45;
const HEAD = LONG / 2;
const CLOSER = LONG / 4;

type Span = [from: number, to: number];
type Point = [x: number, y: number];

export type Brick = { at: number; d: string; tone: number };
/** Anything that is not a brick: it arrives when the courses reach `at`. */
export type Part = { at: number; name: string };
export type Build = {
  bricks: Brick[];
  parts: Part[];
  /** The course count when the last piece has landed. */
  end: number;
  place: { x: number; scale: number };
};

/** Each course starts a little before the one below is finished, as a racked-back corner does. */
const when = (course: number, x: number) => course + (Math.min(x, 900) / 900) * 3;

const tone = (course: number, x: number) =>
  Math.floor(Math.abs(Math.sin(course * 12.9 + x * 7.3)) * 40) % 4;

/** Half-brick overlap on one lattice, so openings leave whole and half bricks only. */
function stretcher(course: number, [from, to]: Span): Span[] {
  const row: Span[] = [];
  for (let x = Math.floor(from / LONG) * LONG - (course % 2) * HEAD; x < to; x += LONG) {
    const a = Math.max(x, from);
    const b = Math.min(x + LONG, to);
    if (b > a) row.push([a, b]);
  }
  return row;
}

/** Headers sit over the middle of stretchers; a closer beside each end header makes it work. */
function flemish(course: number, [from, to]: Span): Span[] {
  const row: Span[] = [];
  let x = from;
  const add = (w: number) => {
    row.push([x, x + w]);
    x += w;
  };
  if (course % 2) {
    add(HEAD);
    add(CLOSER);
  }
  const stop = course % 2 ? to - HEAD - CLOSER : to;
  for (let long = true; x < stop - 1; long = !long) add(long ? LONG : HEAD);
  if (course % 2) {
    add(CLOSER);
    add(HEAD);
  }
  return row;
}

/** Keeps the part of a shape where side(point) is positive: the cut along a rake. */
function cut(shape: Point[], side: (p: Point) => number): Point[] {
  return shape.flatMap((p, i) => {
    const q = shape[(i + 1) % shape.length];
    const a = side(p);
    const b = side(q);
    const keep: Point[] = a >= 0 ? [p] : [];
    if (a >= 0 !== b >= 0) {
      const t = a / (a - b);
      keep.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
    return keep;
  });
}

const round = (n: number) => Math.round(n * 100) / 100;

function box([a, b]: Span, course: number, high = 1): Point[] {
  const top = -(course + high) * COURSE + 1;
  const low = -course * COURSE - 1;
  return [
    [a + 1, top],
    [b - 1, top],
    [b - 1, low],
    [a + 1, low],
  ];
}

const path = (p: Point[]) => `M${p.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;

const lay = (row: Span[], course: number): Brick[] =>
  row.map((span) => ({
    at: when(course, span[0]),
    d: path(box(span, course)),
    // the burnt ends of headers are the darkest
    tone: span[1] - span[0] === HEAD ? 4 : tone(course, span[0]),
  }));

/** Bricks on end over an opening, three courses high. */
function soldiers([from, to]: Span, course: number): Brick[] {
  const row: Brick[] = [];
  for (let x = from; x < to; x += COURSE) {
    row.push({
      at: when(course + 0.5, x),
      d: path(box([x, x + COURSE], course, 3)),
      tone: tone(course, x),
    });
  }
  return row;
}

const courses = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);

function finish(bricks: Brick[], parts: Part[], place: Build["place"]): Build {
  const end = Math.max(...bricks.map((b) => b.at), ...parts.map((p) => p.at));
  return { bricks, parts, end, place };
}

/** 17 bricks wide, 40 courses high; doors eight bricks wide, a window of three. */
function extension(): Build {
  const row = (c: number): Span[] => {
    if (c >= 31) return [[0, 765]];
    if (c >= 14)
      return [
        [0, 90],
        [450, 540],
        [675, 765],
      ];
    return [
      [0, 90],
      [450, 765],
    ];
  };
  const bricks = courses(0, 40).flatMap((c) =>
    lay(
      row(c).flatMap((s) => stretcher(c, s)),
      c,
    ).map((b) => (b.tone === 4 ? { ...b, tone: 1 } : b)),
  );
  return finish(
    [...bricks, ...soldiers([90, 450], 28), ...soldiers([540, 675], 28)],
    [
      { at: 0, name: "house" },
      { at: 2, name: "doors" },
      { at: 14, name: "window" },
      { at: 43, name: "parapet" },
    ],
    { x: 62, scale: 0.9 },
  );
}

/** The gable over a bungalow 20 bricks wide, 30 courses to the ridge. */
export const EAVES = 33;
function loft(): Build {
  const foot = EAVES * COURSE;
  const bricks = courses(EAVES, EAVES + 30).flatMap((c): Brick[] => {
    const up = c - EAVES;
    const spans: Span[] =
      up >= 4 && up < 21
        ? [
            [up * COURSE, 360],
            [540, 900 - up * COURSE],
          ]
        : [[up * COURSE, 900 - up * COURSE]];
    return spans
      .flatMap(([a, b]) => stretcher(c, [a, b]))
      .flatMap((s) => {
        const left = cut(box(s, c), ([x, y]) => x + y + foot);
        const shape = cut(left, ([x, y]) => 900 - x + y + foot);
        return shape.length > 2 ? [{ at: when(c, s[0]), d: path(shape), tone: tone(c, s[0]) }] : [];
      });
  });
  return finish(
    [...bricks, ...soldiers([360, 540], EAVES + 18)],
    [
      { at: 0, name: "bungalow" },
      { at: EAVES + 4, name: "loftWindow" },
      { at: EAVES + 33, name: "roof" },
    ],
    { x: 72, scale: 0.75 },
  );
}

/** One brick thick, so Flemish: a panel, two piers with a gate between them, a long panel. */
function garden(): Build {
  const panels: Span[] = [
    [0, 382.5],
    [697.5, 1282.5],
  ];
  const piers: Span[] = [
    [382.5, 450],
    [630, 697.5],
  ];
  const pier = (c: number, [a, b]: Span): Span[] =>
    c % 2
      ? [
          [a, a + HEAD],
          [a + HEAD, b],
        ]
      : [
          [a, a + LONG],
          [a + LONG, b],
        ];
  const bricks = courses(0, 30).flatMap((c) =>
    lay(
      [
        ...(c < 24 ? panels.flatMap((s) => flemish(c, s)) : []),
        ...piers.flatMap((s) => pier(c, s)),
      ],
      c,
    ),
  );
  return finish(
    bricks,
    [
      { at: 0, name: "tree" },
      { at: 27, name: "coping" },
      { at: 33, name: "caps" },
      { at: 34, name: "gate" },
    ],
    { x: 20, scale: 1 },
  );
}

export const builds: Record<JobId, Build> = {
  extension: extension(),
  loft: loft(),
  garden: garden(),
};
