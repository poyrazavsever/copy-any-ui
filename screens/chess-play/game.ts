import {
  columnOf,
  inCheck,
  type Kind,
  legalMoves,
  type Move,
  type Position,
  play,
  rowOf,
  type Squares,
} from "./rules";

/** One move in a game: how it is written, and the board after it. */
export type Step = { move: Move; note: string; after: Position };
export type Game = { start: Position; steps: Step[] };
export type End = "mate" | "stalemate" | "draw" | null;

export const NAMES: Record<Kind, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

export const nameOf = (square: number) => `${"abcdefgh"[columnOf(square)]}${8 - rowOf(square)}`;

/** Reads a position in FEN, the usual one-line way to write a board down. */
export function readBoard(fen: string): Position {
  const [rows, side = "w", castle = "-", passing = "-"] = fen.split(" ");
  const signs = [...rows.replace(/\//g, "")].flatMap((sign) =>
    Number(sign) ? Array<string>(Number(sign)).fill("") : [sign],
  );
  return {
    squares: signs.map((sign, id) =>
      sign ? { id, kind: sign.toLowerCase() as Kind, white: sign !== sign.toLowerCase() } : null,
    ),
    white: side === "w",
    castle: castle === "-" ? "" : castle,
    passing: passing === "-" ? -1 : (8 - Number(passing[1])) * 8 + "abcdefgh".indexOf(passing[0]),
    calm: 0,
  };
}

export const now = ({ start, steps }: Game, at = steps.length) => steps[at - 1]?.after ?? start;

const takes = ({ squares, passing }: Position, { from, to }: Move) =>
  squares[to] !== null || (squares[from]?.kind === "p" && to === passing);

/** Writes a move the way chess books do: Nf3, exd5, O-O, Rad1, e8=Q+, Qh7#. */
export function write(position: Position, move: Move) {
  const piece = position.squares[move.from];
  if (!piece) return "";
  const legal = legalMoves(position);
  const after = play(position, move);
  const sign = inCheck(after) ? (legalMoves(after).length ? "+" : "#") : "";
  if (piece.kind === "k" && Math.abs(move.to - move.from) === 2) {
    return (move.to > move.from ? "O-O" : "O-O-O") + sign;
  }
  const from = nameOf(move.from);
  const target = (takes(position, move) ? "x" : "") + nameOf(move.to);
  if (piece.kind === "p") {
    const turned = move.promote ? `=${move.promote.toUpperCase()}` : "";
    return (target[0] === "x" ? from[0] : "") + target + turned + sign;
  }
  // When a twin could go there too, say which one: by column, else by row, else by both.
  const twins = legal.filter(
    (other) =>
      other.to === move.to &&
      other.from !== move.from &&
      position.squares[other.from]?.kind === piece.kind,
  );
  const column = twins.some((twin) => columnOf(twin.from) === columnOf(move.from));
  const row = twins.some((twin) => rowOf(twin.from) === rowOf(move.from));
  const which = twins.length === 0 ? "" : !column ? from[0] : !row ? from[1] : from;
  return piece.kind.toUpperCase() + which + target + sign;
}

/** The same move in words, for people who do not read notation. */
export function say(position: Position, move: Move) {
  const piece = position.squares[move.from];
  if (!piece) return "";
  const after = play(position, move);
  const check = inCheck(after) ? (legalMoves(after).length ? ", check" : ", mate") : "";
  if (piece.kind === "k" && Math.abs(move.to - move.from) === 2) {
    return `castles ${move.to > move.from ? "short" : "long"}${check}`;
  }
  const turned = move.promote ? ` and becomes a ${NAMES[move.promote]}` : "";
  const way = takes(position, move) ? "takes on" : "to";
  return `${NAMES[piece.kind]} ${way} ${nameOf(move.to)}${turned}${check}`;
}

export function add(game: Game, move: Move): Game {
  const before = now(game);
  const step = { move, note: write(before, move), after: play(before, move) };
  return { ...game, steps: [...game.steps, step] };
}

/** Plays moves written in notation, such as "e4 e5 Nf3". Stops at one that is not legal. */
export function replay(start: Position, notes: string): Game {
  let game: Game = { start, steps: [] };
  for (const note of notes.split(" ").filter(Boolean)) {
    const before = now(game);
    const move = legalMoves(before).find((one) => write(before, one) === note);
    if (!move) break;
    game = add(game, move);
  }
  return game;
}

/** Too little left to mate with: bare kings, or one knight or bishop on the whole board. */
function tooFew(squares: Squares) {
  const rest = squares.filter((piece) => piece && piece.kind !== "k");
  return rest.length === 0 || (rest.length === 1 && /[nb]/.test(rest[0]?.kind ?? ""));
}

const signOf = ({ squares, white, castle, passing }: Position) =>
  `${squares.map((piece) => (piece ? piece.kind + (piece.white ? 1 : 0) : "-")).join("")}${white}${castle}${passing}`;

/** Mate, stalemate, or a draw: too few pieces, fifty calm moves each, the same board three times. */
export function endOf(game: Game): End {
  const position = now(game);
  if (legalMoves(position).length === 0) return inCheck(position) ? "mate" : "stalemate";
  const sign = signOf(position);
  const times = [game.start, ...game.steps.map((step) => step.after)].filter(
    (one) => signOf(one) === sign,
  ).length;
  return tooFew(position.squares) || position.calm >= 100 || times >= 3 ? "draw" : null;
}

/** After White's move: a reply that avoids mate in the moves left, "draw" if it is stalemate, or null. */
export function wayOut(position: Position, left: number): Move | "draw" | null {
  const replies = legalMoves(position);
  if (replies.length === 0) return inCheck(position) ? null : "draw";
  if (left <= 1) return replies[0];
  return replies.find((reply) => !findMate(play(position, reply), left - 1)) ?? null;
}

/** The first move that forces mate in so many moves, whatever the other side does. */
export function findMate(position: Position, left: number): Move | undefined {
  return legalMoves(position).find((move) => wayOut(play(position, move), left) === null);
}
