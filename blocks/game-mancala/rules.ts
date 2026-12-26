/*
 * Kalah with six cups and four stones a cup.
 * Cups 0 to 5 belong to player 0, 6 is their store; 7 to 12 belong to player 1, 13 is their store.
 * Stones are sown towards the own store and past it; the other player's store is left out.
 */

export type Player = 0 | 1;
export type Board = number[];
export type Level = "gentle" | "steady" | "sharp";
export type Move = {
  from: number;
  /** Where each stone falls, in order. */
  path: number[];
  /** Cups emptied into the store by a capture, and the store itself. */
  captured: number[];
  /** Cups swept up at the end of the game. */
  swept: number[];
  again: boolean;
  over: boolean;
  board: Board;
  next: Player;
};

export const STORE = [6, 13] as const;
export const start = (): Board => [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
export const opposite = (cup: number) => 12 - cup;
export const owner = (cup: number): Player => (cup < 7 ? 0 : 1);
export const cupsOf = (p: Player) => [0, 1, 2, 3, 4, 5].map((i) => i + p * 7);
export const choices = (board: Board, p: Player) => cupsOf(p).filter((c) => board[c] > 0);

export function sow(before: Board, from: number): Move {
  const p = owner(from);
  const board = [...before];
  const path: number[] = [];
  let hand = board[from];
  board[from] = 0;
  let at = from;
  while (hand > 0) {
    at = (at + 1) % 14;
    if (at === STORE[1 - p]) continue;
    board[at]++;
    path.push(at);
    hand--;
  }

  /* The last stone in an empty cup of your own takes the cup across, and itself. */
  const captured: number[] = [];
  const own = at !== STORE[p] && owner(at) === p;
  if (own && board[at] === 1 && board[opposite(at)] > 0) {
    captured.push(opposite(at), at);
    board[STORE[p]] += board[opposite(at)] + 1;
    board[opposite(at)] = 0;
    board[at] = 0;
  }

  /* As soon as one side is empty, what is left goes to the player it belongs to. */
  const swept: number[] = [];
  const over = [0, 1].some((q) => !choices(board, q as Player).length);
  if (over)
    for (const q of [0, 1] as const)
      for (const c of choices(board, q)) {
        swept.push(c);
        board[STORE[q]] += board[c];
        board[c] = 0;
      }

  const again = !over && at === STORE[p];
  return {
    from,
    path,
    captured,
    swept,
    again,
    over,
    board,
    next: again ? p : ((1 - p) as Player),
  };
}

/** How good the board is for player `p`: stones in the store, and a little for those at home. */
function worth(board: Board, p: Player) {
  let home = 0;
  for (let i = 0; i < 6; i++) home += board[i + p * 7] - board[i + (1 - p) * 7];
  return (board[STORE[p]] - board[STORE[1 - p]]) * 10 + home;
}

function search(board: Board, turn: Player, me: Player, depth: number, low: number, high: number) {
  const options = choices(board, turn);
  if (!depth || !options.length) return worth(board, me);
  let a = low;
  let b = high;
  let best = turn === me ? -1e9 : 1e9;
  /* Cups next to the store first: they give the extra turns, so more is cut off. */
  for (let i = options.length - 1; i >= 0; i--) {
    const m = sow(board, options[i]);
    const v = m.over ? worth(m.board, me) * 20 : search(m.board, m.next, me, depth - 1, a, b);
    if (turn === me) {
      best = Math.max(best, v);
      a = Math.max(a, v);
    } else {
      best = Math.min(best, v);
      b = Math.min(b, v);
    }
    if (a >= b) break;
  }
  return best;
}

/** The computer's choice. `chance` is a number from 0 to 1, only the gentle level uses it. */
export function choose(board: Board, p: Player, level: Level, chance: number): number {
  const options = choices(board, p);
  if (level === "gentle" && chance < 0.6)
    return options[Math.floor((chance / 0.6) * options.length)];
  const depth = { gentle: 0, steady: 3, sharp: 8 }[level];
  let best = options[0];
  let top = Number.NEGATIVE_INFINITY;
  for (const cup of [...options].reverse()) {
    const m = sow(board, cup);
    const v = m.over ? worth(m.board, p) * 20 : search(m.board, m.next, p, depth, -1e9, 1e9);
    if (v > top) {
      top = v;
      best = cup;
    }
  }
  return best;
}
