export const SIZE = 8;
export type Color = "yellow" | "green" | "mint" | "pink" | "coral";
export type Cell = { id: number; color: Color; fresh?: boolean };
export type Board = (Cell | null)[];
export type Shape = { name: string; color: Color; cells: [number, number][]; w: number; h: number };
export type Tray = (Shape | null)[];
export type State = { board: Board; tray: Tray; score: number };

const make = (name: string, color: Color, rows: string): Shape => {
  const lines = rows.split("/");
  const cells = lines.flatMap((l, r) =>
    [...l].flatMap((c, x) => (c === "#" ? [[r, x] as [number, number]] : [])),
  );
  return { name, color, cells, w: Math.max(...lines.map((l) => l.length)), h: lines.length };
};

export const shapes = {
  corner: make("Corner", "yellow", "#./##"),
  cornerBack: make("Corner", "yellow", "##/.#"),
  post: make("Long T", "mint", "###/.#./.#."),
  tee: make("T", "coral", "###/.#."),
  teeUp: make("T", "coral", ".#/##/.#"),
  square: make("Square", "green", "##/##"),
  pair: make("Pair", "pink", "##"),
  pairUp: make("Pair", "pink", "#/#"),
  three: make("Line of three", "pink", "###"),
  threeUp: make("Line of three", "pink", "#/#/#"),
  four: make("Line of four", "yellow", "####"),
  fourUp: make("Line of four", "yellow", "#/#/#/#"),
  five: make("Line of five", "coral", "#####"),
  ell: make("L", "green", "#./#./##"),
  ellFlat: make("L", "green", "###/#.."),
  jay: make("J", "mint", ".#/.#/##"),
  jayFlat: make("J", "mint", "#../###"),
  ess: make("S", "mint", ".##/##."),
  zed: make("Z", "coral", "#./##/.#"),
  step: make("Step", "yellow", ".##/##./.#."),
  wide: make("Wide corner", "pink", "#../#../###"),
  block: make("Block", "green", "##/##/##"),
};
const all = Object.values(shapes);

const start = [
  "........",
  "........",
  ".YY.....",
  "YYGG....",
  ".YGG....",
  "MMG.PPPG",
  ".MMMPOPG",
  "..YOOOGG",
];
const letters: Record<string, Color> = {
  Y: "yellow",
  G: "green",
  M: "mint",
  P: "pink",
  O: "coral",
};

/** A game that is already going, so there is something to finish. */
export const opening: State = {
  board: start.flatMap((l, r) =>
    [...l].map((c, x) => (letters[c] ? { id: r * SIZE + x + 1, color: letters[c] } : null)),
  ),
  tray: [shapes.corner, shapes.post, shapes.step],
  score: 260,
};

export const fits = (board: Board, shape: Shape, r: number, c: number) =>
  shape.cells.every(([y, x]) => {
    const [a, b] = [r + y, c + x];
    return a >= 0 && b >= 0 && a < SIZE && b < SIZE && !board[a * SIZE + b];
  });

/** The first free place, from the bottom up. */
export function place(board: Board, shape: Shape): [number, number] | null {
  for (let r = SIZE - shape.h; r >= 0; r--)
    for (let c = 0; c <= SIZE - shape.w; c++) if (fits(board, shape, r, c)) return [r, c];
  return null;
}

/** Every row and column that is full once the shape lies at r, c. */
export function full(board: Board, shape: Shape, r: number, c: number): number[] {
  const on = new Set(shape.cells.map(([y, x]) => (r + y) * SIZE + c + x));
  const taken = (i: number) => !!board[i] || on.has(i);
  const hit = new Set<number>();
  for (let k = 0; k < SIZE; k++) {
    const row = Array.from({ length: SIZE }, (_, i) => k * SIZE + i);
    const col = Array.from({ length: SIZE }, (_, i) => i * SIZE + k);
    for (const line of [row, col]) if (line.every(taken)) for (const i of line) hit.add(i);
  }
  return [...hit];
}
export const lineCount = (hit: number[]) => {
  const has = new Set(hit);
  let n = 0;
  for (let k = 0; k < SIZE; k++) {
    if (Array.from({ length: SIZE }, (_, i) => k * SIZE + i).every((i) => has.has(i))) n++;
    if (Array.from({ length: SIZE }, (_, i) => i * SIZE + k).every((i) => has.has(i))) n++;
  }
  return n;
};

/** Three new pieces, of which at least one has a place if any shape has. */
export function deal(board: Board): Tray {
  const pick = (from: Shape[]) => from[Math.floor(Math.random() * from.length)];
  const able = all.filter((s) => place(board, s));
  const three = [pick(able.length ? able : all), pick(all), pick(all)];
  return three.sort(() => Math.random() - 0.5);
}
