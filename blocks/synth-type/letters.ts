/**
 * An alphabet made of four parts: a quarter arc, a bar, a stub that ends a stroke, and a dot.
 * Everything sits on five rails: -1 (tail), 0 (baseline), 1 (middle), 2 (top), 3 (tall letters).
 */

export type Kind = "arc" | "bar" | "stub" | "dot";
/** x and y in units, y upwards; turn in quarter turns against the clock. */
export type Part = { kind: Kind; x: number; y: number; turn: number };

/** Thickness of a stroke. */
export const THICK = 0.6;
/** Room between two letters, edge to edge. */
const GAP = 0.44;

export const shapes: Record<Kind, string> = {
  arc: "M.5 .5A1 1 0 0 0-.5-.5",
  bar: "M-.54 0H.54",
  stub: `M-.05 0H${THICK / 2}`,
  dot: "M0 0H.001",
};

/** A quarter of a circle around x, y. 0: upper right, 1: upper left, 2: lower left, 3: lower right. */
const arc = (x: number, y: number, turn: number): Part => ({
  kind: "arc",
  x: x + (turn === 0 || turn === 3 ? 0.5 : -0.5),
  y: y + (turn < 2 ? 0.5 : -0.5),
  turn,
});
/** Bars that start at x, y and run to the right or upwards. */
const flat = (x: number, y: number, long = 1): Part[] =>
  Array.from({ length: long }, (_, i) => ({ kind: "bar", x: x + i + 0.5, y, turn: 0 }));
const tall = (x: number, y: number, long = 1): Part[] =>
  Array.from({ length: long }, (_, i) => ({ kind: "bar", x, y: y + i + 0.5, turn: 1 }));
/** The end of a stroke. 0: right, 1: up, 2: left, 3: down. */
const end = (x: number, y: number, turn: number): Part => ({ kind: "stub", x, y, turn });
const dot = (x: number, y: number): Part => ({ kind: "dot", x, y, turn: 0 });

const left = [arc(1, 1, 1), arc(1, 1, 2)];
const right = [arc(2, 1, 0), arc(2, 1, 3)];
const high = [...tall(0, 0, 3), end(0, 3, 1), end(0, 0, 3)];
const highRight = [...tall(3, 0, 3), end(3, 3, 1), end(3, 0, 3)];

/** Every letter: how wide it is between the middles of its outer strokes, and its parts. */
const alphabet: Record<string, readonly [number, Part[]]> = {
  a: [3, [...left, ...flat(1, 2), arc(2, 1, 0), ...flat(1, 0, 2), ...tall(3, 0), end(3, 0, 3)]],
  b: [3, [...high, ...flat(0, 2, 2), ...right, ...flat(0, 0, 2)]],
  c: [3, [...left, ...flat(1, 2, 2), end(3, 2, 0), ...flat(1, 0, 2), end(3, 0, 0)]],
  d: [3, [...highRight, ...flat(1, 2, 2), ...left, ...flat(1, 0, 2)]],
  e: [
    3,
    [
      ...left,
      ...flat(1, 2),
      arc(2, 1, 0),
      ...flat(0, 1, 3),
      end(3, 1, 3),
      ...flat(1, 0, 2),
      end(3, 0, 0),
    ],
  ],
  f: [
    2,
    [
      ...tall(0, 0, 2),
      end(0, 0, 3),
      arc(1, 2, 1),
      ...flat(1, 3),
      end(2, 3, 0),
      ...flat(0, 2, 2),
      end(2, 2, 0),
    ],
  ],
  g: [
    3,
    [
      ...left,
      ...flat(1, 2, 2),
      ...flat(1, 0, 2),
      ...tall(3, 0, 2),
      end(3, 2, 1),
      arc(2, 0, 3),
      ...flat(1, -1),
      end(1, -1, 2),
    ],
  ],
  h: [3, [...high, ...flat(0, 2, 2), arc(2, 1, 0), ...tall(3, 0), end(3, 0, 3)]],
  i: [0, [...tall(0, 0, 2), end(0, 0, 3), end(0, 2, 1), dot(0, 3)]],
  j: [1, [...tall(1, 0, 2), end(1, 2, 1), arc(0, 0, 3), end(0, -1, 2), dot(1, 3)]],
  k: [3, [...high, ...flat(0, 1, 2), arc(2, 2, 3), end(3, 2, 1), arc(2, 0, 0), end(3, 0, 3)]],
  l: [1, [...tall(0, 1, 2), end(0, 3, 1), arc(1, 1, 2), end(1, 0, 0)]],
  m: [
    4,
    [
      ...tall(0, 0),
      end(0, 0, 3),
      arc(1, 1, 1),
      arc(1, 1, 0),
      ...tall(2, 0),
      end(2, 0, 3),
      arc(3, 1, 1),
      arc(3, 1, 0),
      ...tall(4, 0),
      end(4, 0, 3),
    ],
  ],
  n: [
    3,
    [
      ...tall(0, 0),
      end(0, 0, 3),
      arc(1, 1, 1),
      ...flat(1, 2),
      arc(2, 1, 0),
      ...tall(3, 0),
      end(3, 0, 3),
    ],
  ],
  o: [3, [...left, ...right, ...flat(1, 2), ...flat(1, 0)]],
  p: [
    3,
    [...tall(0, -1, 3), end(0, -1, 3), end(0, 2, 1), ...flat(0, 2, 2), ...right, ...flat(0, 0, 2)],
  ],
  q: [
    3,
    [...tall(3, -1, 3), end(3, -1, 3), end(3, 2, 1), ...flat(1, 2, 2), ...left, ...flat(1, 0, 2)],
  ],
  r: [2, [...tall(0, 0), end(0, 0, 3), arc(1, 1, 1), ...flat(1, 2), end(2, 2, 0)]],
  s: [
    3,
    [
      arc(1, 1, 1),
      ...flat(1, 2, 2),
      end(3, 2, 0),
      end(0, 1, 3),
      ...flat(0, 1, 3),
      end(3, 1, 1),
      arc(2, 1, 3),
      ...flat(0, 0, 2),
      end(0, 0, 2),
    ],
  ],
  t: [
    2,
    [
      ...tall(0, 1, 2),
      end(0, 3, 1),
      arc(1, 1, 2),
      ...flat(1, 0),
      end(2, 0, 0),
      ...flat(0, 2, 2),
      end(2, 2, 0),
    ],
  ],
  u: [
    3,
    [
      ...tall(0, 1),
      end(0, 2, 1),
      arc(1, 1, 2),
      ...flat(1, 0),
      arc(2, 1, 3),
      ...tall(3, 1),
      end(3, 2, 1),
    ],
  ],
  v: [
    3,
    [
      ...tall(0, 0, 2),
      end(0, 2, 1),
      end(0, 0, 3),
      ...flat(0, 0, 2),
      arc(2, 1, 3),
      ...tall(3, 1),
      end(3, 2, 1),
    ],
  ],
  w: [
    4,
    [
      ...tall(0, 1),
      end(0, 2, 1),
      arc(1, 1, 2),
      arc(1, 1, 3),
      ...tall(2, 1),
      end(2, 2, 1),
      arc(3, 1, 2),
      arc(3, 1, 3),
      ...tall(4, 1),
      end(4, 2, 1),
    ],
  ],
  x: [
    3,
    [
      end(0, 2, 2),
      arc(0, 1, 0),
      arc(0, 1, 3),
      end(0, 0, 2),
      ...flat(1, 1),
      end(3, 2, 0),
      arc(3, 1, 1),
      arc(3, 1, 2),
      end(3, 0, 0),
    ],
  ],
  y: [
    3,
    [
      ...tall(0, 1),
      end(0, 2, 1),
      arc(1, 1, 2),
      ...flat(1, 0, 2),
      ...tall(3, 0, 2),
      end(3, 2, 1),
      arc(2, 0, 3),
      ...flat(1, -1),
      end(1, -1, 2),
    ],
  ],
  z: [
    3,
    [
      end(0, 2, 2),
      ...flat(0, 2, 3),
      end(3, 2, 1),
      arc(2, 2, 3),
      ...flat(1, 1),
      arc(1, 0, 1),
      end(0, 0, 3),
      ...flat(0, 0, 3),
      end(3, 0, 0),
    ],
  ],
};

export const LONGEST = 7;
export const clean = (word: string) =>
  word
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .slice(0, LONGEST);

/** Puts the parts of a word side by side. Starts at the outer edge of the first letter. */
export function compose(word: string) {
  const parts: Part[] = [];
  const edges: number[] = [];
  let x = 0;
  for (const letter of word) {
    const [wide, list] = alphabet[letter];
    if (x) x += GAP;
    edges.push(x);
    for (const p of list) parts.push({ ...p, x: p.x + x + THICK / 2 });
    x += wide + THICK;
  }
  edges.push(x);
  return { parts, edges, wide: x };
}

/** How many of each part the case holds: enough for the hungriest word of seven letters. */
export const stock: Record<Kind, number> = (() => {
  const most = { arc: 0, bar: 0, stub: 0, dot: 0 };
  for (const [, list] of Object.values(alphabet))
    for (const kind of Object.keys(most) as Kind[])
      most[kind] = Math.max(most[kind], list.filter((p) => p.kind === kind).length);
  for (const kind of Object.keys(most) as Kind[]) most[kind] *= LONGEST;
  return most;
})();
