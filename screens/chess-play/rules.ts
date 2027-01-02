/** The rules of chess. Squares count from 0 (a8) along the rows to 63 (h1). */
export type Kind = "p" | "n" | "b" | "r" | "q" | "k";
/** The id stays with a piece for the whole game, so the board can slide it from square to square. */
export type Piece = { id: number; kind: Kind; white: boolean };
export type Squares = (Piece | null)[];
export type Move = { from: number; to: number; promote?: Kind };
export type Position = {
  squares: Squares;
  white: boolean;
  /** Who may still castle and where to, as in FEN: "KQkq". */
  castle: string;
  /** The square a pawn has just jumped over, if a pawn stands ready to take it there; or -1. */
  passing: number;
  /** Moves since a pawn moved or something was taken, counted for both sides. */
  calm: number;
};

const STRAIGHT = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
];
const SLANTED = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const JUMPS = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
];
const WAYS = {
  n: JUMPS,
  b: SLANTED,
  r: STRAIGHT,
  q: [...STRAIGHT, ...SLANTED],
  k: [...STRAIGHT, ...SLANTED],
};
const FIGURES = ["n", "b", "r", "q", "k"] as const;
export const CHOICES = ["q", "r", "b", "n"] as const;

export const columnOf = (square: number) => square % 8;
export const rowOf = (square: number) => square >> 3;

/** The square some columns and rows away, or -1 when that is off the board. */
function beside(square: number, columns: number, rows: number) {
  const column = columnOf(square) + columns;
  const row = rowOf(square) + rows;
  return column < 0 || column > 7 || row < 0 || row > 7 ? -1 : row * 8 + column;
}

/** Every square a figure sees from here, up to and with the first piece in its way. */
function reach(squares: Squares, from: number, kind: (typeof FIGURES)[number]) {
  const seen: number[] = [];
  for (const [columns, rows] of WAYS[kind]) {
    let at = beside(from, columns, rows);
    while (at >= 0) {
      seen.push(at);
      if (squares[at] || kind === "n" || kind === "k") break;
      at = beside(at, columns, rows);
    }
  }
  return seen;
}

/** Looks back from the square: a knight that could jump away from here could also jump here. */
function attacked(squares: Squares, square: number, byWhite: boolean) {
  const stands = (at: number, kind: Kind) =>
    squares[at]?.kind === kind && squares[at].white === byWhite;
  const behind = byWhite ? 1 : -1;
  return (
    [-1, 1].some((side) => stands(beside(square, side, behind), "p")) ||
    FIGURES.some((kind) => reach(squares, square, kind).some((at) => stands(at, kind)))
  );
}

export const kingOf = (squares: Squares, white: boolean) =>
  squares.findIndex((piece) => piece?.kind === "k" && piece.white === white);

export const inCheck = ({ squares, white }: Position) =>
  attacked(squares, kingOf(squares, white), !white);

function pawnMoves({ squares, white, passing }: Position, from: number): Move[] {
  const ahead = white ? -1 : 1;
  const targets: number[] = [];
  const one = beside(from, 0, ahead);
  if (one >= 0 && !squares[one]) {
    targets.push(one);
    const two = beside(from, 0, ahead * 2);
    if (rowOf(from) === (white ? 6 : 1) && !squares[two]) targets.push(two);
  }
  for (const side of [-1, 1]) {
    const to = beside(from, side, ahead);
    if (to < 0) continue;
    const other = squares[to];
    if (other ? other.white !== white : to === passing) targets.push(to);
  }
  return targets.flatMap((to) =>
    rowOf(to) === 0 || rowOf(to) === 7
      ? CHOICES.map((promote) => ({ from, to, promote }))
      : [{ from, to }],
  );
}

/** The king may not stand in check, pass through it or land in it; that last part is tested for every move. */
function castleMoves({ squares, white, castle }: Position): Move[] {
  const from = white ? 60 : 4;
  const free = (...list: number[]) => list.every((step) => !squares[from + step]);
  const safe = (step: number) => !attacked(squares, from + step, !white);
  const moves: Move[] = [];
  if (castle.includes(white ? "K" : "k") && free(1, 2) && safe(0) && safe(1)) {
    moves.push({ from, to: from + 2 });
  }
  if (castle.includes(white ? "Q" : "q") && free(-1, -2, -3) && safe(0) && safe(-1)) {
    moves.push({ from, to: from - 2 });
  }
  return moves;
}

/** What a corner or a king's square takes away once something leaves it or lands on it. */
const RIGHTS: Record<number, string> = { 0: "q", 4: "kq", 7: "k", 56: "Q", 60: "KQ", 63: "K" };

/** The position after a move. It trusts the move; take one from `legalMoves`. */
export function play(position: Position, { from, to, promote }: Move): Position {
  const squares = [...position.squares];
  const piece = squares[from];
  if (!piece) return position;
  const { white } = piece;
  const back = white ? 8 : -8;
  const pawn = piece.kind === "p";
  const taken = squares[to] !== null;

  squares[from] = null;
  squares[to] = promote ? { ...piece, kind: promote } : piece;
  if (pawn && to === position.passing) squares[to + back] = null;
  if (piece.kind === "k" && Math.abs(to - from) === 2) {
    const corner = to > from ? to + 1 : to - 2;
    squares[(from + to) / 2] = squares[corner];
    squares[corner] = null;
  }

  const gone = (RIGHTS[from] ?? "") + (RIGHTS[to] ?? "");
  const ready = [-1, 1].some((side) => {
    const other = squares[beside(to, side, 0)];
    return other?.kind === "p" && other.white !== white;
  });
  return {
    squares,
    white: !white,
    castle: [...position.castle].filter((right) => !gone.includes(right)).join(""),
    passing: pawn && Math.abs(to - from) === 16 && ready ? to + back : -1,
    calm: pawn || taken ? 0 : position.calm + 1,
  };
}

/** Every move the side to move may make, with its king safe afterwards. */
export function legalMoves(position: Position): Move[] {
  const { squares, white } = position;
  const moves = squares.flatMap((piece, from) => {
    if (piece?.white !== white) return [];
    if (piece.kind === "p") return pawnMoves(position, from);
    return reach(squares, from, piece.kind)
      .filter((to) => squares[to]?.white !== white)
      .map((to): Move => ({ from, to }));
  });
  return [...moves, ...castleMoves(position)].filter((move) => {
    const after = play(position, move).squares;
    return !attacked(after, kingOf(after, white), !white);
  });
}
