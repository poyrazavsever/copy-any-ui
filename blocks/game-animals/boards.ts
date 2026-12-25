/** The order matches the numbers in the boards below. */
export const kinds = ["fox", "rabbit", "pig", "frog", "chick", "mouse"] as const;
export type Kind = (typeof kinds)[number];
export type Rect = { r: number; c: number; h: number; w: number };
export type Clue = { r: number; c: number; kind: Kind; need: number; answer: Rect };
export type Board = { size: number; clues: Clue[] };

const board = (size: number, rows: number[][]): Board => ({
  size,
  clues: rows.map(([r, c, k, top, left, h, w]) => ({
    r,
    c,
    kind: kinds[k],
    need: h * w,
    answer: { r: top, c: left, h, w },
  })),
});

/*
 * One animal a line: its row and column, its kind, then the bed that fits: row, column, height,
 * width. Every board was checked with a solver and has exactly one answer.
 */
export const boards: Board[] = [
  board(6, [
    [0, 1, 5, 0, 0, 2, 3],
    [0, 3, 4, 0, 3, 1, 3],
    [1, 3, 3, 1, 3, 4, 2],
    [1, 5, 0, 1, 5, 2, 1],
    [3, 2, 1, 2, 0, 2, 3],
    [3, 5, 2, 3, 5, 3, 1],
    [4, 2, 2, 4, 0, 2, 3],
    [5, 3, 4, 5, 3, 1, 2],
  ]),
  board(6, [
    [1, 0, 4, 0, 0, 4, 2],
    [1, 3, 1, 0, 2, 2, 2],
    [0, 4, 0, 0, 4, 2, 1],
    [3, 5, 2, 0, 5, 4, 1],
    [2, 2, 5, 2, 2, 2, 3],
    [4, 1, 3, 4, 0, 2, 3],
    [4, 3, 4, 4, 3, 2, 2],
    [4, 5, 1, 4, 5, 2, 1],
  ]),
  board(6, [
    [0, 0, 0, 0, 0, 4, 1],
    [1, 2, 5, 0, 1, 2, 4],
    [2, 5, 2, 0, 5, 3, 1],
    [2, 1, 3, 2, 1, 2, 2],
    [3, 4, 1, 2, 3, 3, 2],
    [5, 5, 4, 3, 5, 3, 1],
    [4, 0, 1, 4, 0, 2, 2],
    [5, 2, 5, 4, 2, 2, 1],
    [5, 4, 2, 5, 3, 1, 2],
  ]),
  board(7, [
    [0, 1, 0, 0, 0, 3, 3],
    [1, 3, 2, 0, 3, 3, 2],
    [0, 5, 5, 0, 5, 3, 2],
    [3, 0, 3, 3, 0, 3, 2],
    [3, 4, 4, 3, 2, 2, 3],
    [3, 6, 1, 3, 5, 2, 2],
    [5, 2, 2, 5, 2, 1, 4],
    [5, 6, 4, 5, 6, 2, 1],
    [6, 0, 0, 6, 0, 1, 3],
    [6, 3, 5, 6, 3, 1, 3],
  ]),
  board(7, [
    [0, 2, 0, 0, 0, 1, 4],
    [0, 5, 1, 0, 4, 1, 2],
    [1, 6, 3, 0, 6, 3, 1],
    [3, 0, 2, 1, 0, 3, 4],
    [1, 4, 4, 1, 4, 2, 2],
    [4, 4, 5, 3, 4, 2, 3],
    [6, 0, 5, 4, 0, 3, 2],
    [4, 2, 0, 4, 2, 3, 2],
    [6, 5, 3, 5, 4, 2, 2],
    [5, 6, 4, 5, 6, 2, 1],
  ]),
  board(7, [
    [0, 1, 1, 0, 0, 2, 3],
    [2, 3, 5, 0, 3, 3, 2],
    [1, 5, 4, 0, 5, 4, 2],
    [2, 1, 0, 2, 0, 2, 2],
    [2, 2, 2, 2, 2, 4, 1],
    [3, 3, 3, 3, 3, 3, 1],
    [4, 4, 0, 3, 4, 4, 1],
    [6, 0, 5, 4, 0, 3, 2],
    [5, 6, 2, 4, 5, 2, 2],
    [6, 2, 1, 6, 2, 1, 2],
    [6, 6, 3, 6, 5, 1, 2],
  ]),
];

export const has = (b: Rect, r: number, c: number) =>
  r >= b.r && r < b.r + b.h && c >= b.c && c < b.c + b.w;

export const meet = (a: Rect, b: Rect) =>
  a.r < b.r + b.h && b.r < a.r + a.h && a.c < b.c + b.w && b.c < a.c + a.w;

export const same = (a: Rect, b: Rect) => a.r === b.r && a.c === b.c && a.h === b.h && a.w === b.w;

/** The one animal in a bed, if there is exactly one. */
export const guest = (board: Board, bed: Rect) => {
  const inside = board.clues.filter((k) => has(bed, k.r, k.c));
  return { count: inside.length, clue: inside.length === 1 ? inside[0] : undefined };
};

export const right = (board: Board, bed: Rect) => guest(board, bed).clue?.need === bed.h * bed.w;
