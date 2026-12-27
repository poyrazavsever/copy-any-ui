/*
 * Nine men's morris, all of it: the board, the true rules, and a player that thinks a few
 * milliseconds at a time. The 24 points are counted ring by ring from the outside, each ring
 * clockwise from its top left corner. Player 0 begins.
 */

export type Side = 0 | 1;
/** `from` is -1 when the stone comes out of the hand, `take` is -1 when nothing is taken. */
export type Move = { from: number; to: number; take: number };
export type Position = {
  /** -1 for an empty point, or whose stone it is. */
  board: number[];
  hand: [number, number];
  turn: Side;
};

export const STONES = 9;

const steps = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
];
/** Column and row of every point on a grid of seven by seven. */
export const points = [3, 2, 1].flatMap((size) =>
  steps.map(([x, y]) => ({ col: 3 + x * size, row: 3 + y * size })),
);
export const nameOf = (p: number) => `${"abcdefg"[points[p].col]}${7 - points[p].row}`;

export const beside = points.map((_, p) => {
  const ring = p >> 3;
  const k = p & 7;
  const near = [ring * 8 + ((k + 1) & 7), ring * 8 + ((k + 7) & 7)];
  if (k & 1) {
    if (ring > 0) near.push(p - 8);
    if (ring < 2) near.push(p + 8);
  }
  return near;
});

export const lines: [number, number, number][] = [];
for (let ring = 0; ring < 3; ring++)
  for (let k = 0; k < 8; k += 2)
    lines.push([ring * 8 + k, ring * 8 + k + 1, ring * 8 + ((k + 2) & 7)]);
for (let k = 1; k < 8; k += 2) lines.push([k, k + 8, k + 16]);
const through = points.map((_, p) => lines.filter((l) => l.includes(p)));

export const start = (): Position => ({
  board: Array(24).fill(-1),
  hand: [STONES, STONES],
  turn: 0,
});

/** The lines through a point that one side holds completely. */
export const mills = (board: number[], p: number) =>
  board[p] < 0 ? [] : through[p].filter((l) => l.every((q) => board[q] === board[p]));

const closed = (board: number[], p: number) => {
  const side = board[p];
  for (const [a, b, c] of through[p])
    if (board[a] === side && board[b] === side && board[c] === side) return true;
  return false;
};

export const onBoard = (pos: Position, side: number) => {
  let n = 0;
  for (const v of pos.board) if (v === side) n++;
  return n;
};
export const flying = (pos: Position, side: Side) => !pos.hand[side] && onBoard(pos, side) === 3;

/** Where a stone may go: anywhere from the hand or when flying, otherwise to a point beside it. */
export function goals(pos: Position, from: number) {
  const free = (p: number) => pos.board[p] < 0;
  const all = () => points.map((_, p) => p).filter(free);
  if (from < 0) return pos.hand[pos.turn] ? all() : [];
  if (pos.hand[pos.turn] || pos.board[from] !== pos.turn) return [];
  return flying(pos, pos.turn) ? all() : beside[from].filter(free);
}

/** Stones that may be taken: none out of a line of three, unless there are no others. */
export function takeable(board: number[], side: Side) {
  const all: number[] = [];
  for (let p = 0; p < 24; p++) if (board[p] === side) all.push(p);
  const open = all.filter((p) => !closed(board, p));
  return open.length ? open : all;
}

/** The stone goes down. Taking and the change of turn come after. */
function put(pos: Position, from: number, to: number) {
  const board = [...pos.board];
  const hand: [number, number] = [...pos.hand];
  if (from < 0) hand[pos.turn]--;
  else board[from] = -1;
  board[to] = pos.turn;
  return { board, hand };
}
/** The same position with the stone moved, still the same player's turn: now one may be taken. */
export const half = (pos: Position, from: number, to: number): Position => ({
  ...put(pos, from, to),
  turn: pos.turn,
});
export const makesThree = (pos: Position, from: number, to: number) =>
  closed(put(pos, from, to).board, to);

export function play(pos: Position, move: Move): Position {
  const { board, hand } = put(pos, move.from, move.to);
  if (move.take >= 0) board[move.take] = -1;
  return { board, hand, turn: (1 - pos.turn) as Side };
}

export function moves(pos: Position): Move[] {
  const out: Move[] = [];
  const other = (1 - pos.turn) as Side;
  const add = (from: number, to: number) => {
    const { board } = put(pos, from, to);
    if (!closed(board, to)) out.push({ from, to, take: -1 });
    else {
      const prey = takeable(board, other);
      if (prey.length) for (const take of prey) out.push({ from, to, take });
      else out.push({ from, to, take: -1 });
    }
  };
  if (pos.hand[pos.turn]) for (const to of goals(pos, -1)) add(-1, to);
  else
    for (let from = 0; from < 24; from++)
      if (pos.board[from] === pos.turn) for (const to of goals(pos, from)) add(from, to);
  return out;
}

export type End = { winner: Side | null; why: "stones" | "stuck" | "again" | "long" };

/** Two stones left, or no way to move, loses. The same position three times is a draw. */
export function ending(past: Position[], quiet: number): End | null {
  const pos = past[past.length - 1];
  const winner = (1 - pos.turn) as Side;
  if (!pos.hand[pos.turn] && onBoard(pos, pos.turn) < 3) return { winner, why: "stones" };
  if (!moves(pos).length) return { winner, why: "stuck" };
  if (pos.hand[0] || pos.hand[1]) return null;
  const key = keyOf(pos);
  if (past.filter((p) => keyOf(p) === key).length > 2) return { winner: null, why: "again" };
  return quiet >= 60 ? { winner: null, why: "long" } : null;
}
export const keyOf = (pos: Position) => `${pos.board.join("")}/${pos.hand.join()}/${pos.turn}`;

/* ---------- the patient computer ---------- */

export const levels = ["gentle", "steady", "sharp"] as const;
export type Level = (typeof levels)[number];

const WON = 100000;

/** How good a position is for the player whose turn it is. */
function judge(pos: Position) {
  const { board, hand, turn } = pos;
  let score = 0;
  const count = [hand[0], hand[1]];
  const room = [0, 0];
  for (let p = 0; p < 24; p++) {
    const side = board[p];
    if (side < 0) continue;
    count[side]++;
    for (const q of beside[p]) if (board[q] < 0) room[side]++;
  }
  score += (count[turn] - count[1 - turn]) * 100 + (room[turn] - room[1 - turn]) * 4;
  for (const [a, b, c] of lines) {
    const mine = +(board[a] === turn) + +(board[b] === turn) + +(board[c] === turn);
    const theirs = +(board[a] === 1 - turn) + +(board[b] === 1 - turn) + +(board[c] === 1 - turn);
    if (mine === 3) score += 22;
    else if (theirs === 3) score -= 22;
    else if (mine === 2 && !theirs) score += 16;
    else if (theirs === 2 && !mine) score -= 16;
  }
  return score;
}

const lost = (pos: Position) => !pos.hand[pos.turn] && onBoard(pos, pos.turn) < 3;
const sorted = (list: Move[]) => list.sort((a, b) => +(b.take >= 0) - +(a.take >= 0));

function search(pos: Position, depth: number, low: number, high: number): number {
  if (lost(pos)) return -WON - depth;
  if (depth === 0) return judge(pos);
  const list = sorted(moves(pos));
  if (!list.length) return -WON - depth;
  let best = low;
  for (const m of list) {
    const v = -search(play(pos, m), depth - 1, -high, -best);
    if (v > best) best = v;
    if (best >= high) break;
  }
  return best;
}

/** The upper part of the tree, which hands back control between its branches. */
function* slowly(pos: Position, depth: number, low: number, high: number): Generator<void, number> {
  if (depth < 3) {
    yield;
    return search(pos, depth, low, high);
  }
  if (lost(pos)) return -WON - depth;
  const list = sorted(moves(pos));
  if (!list.length) return -WON - depth;
  let best = low;
  for (const m of list) {
    const v = -(yield* slowly(play(pos, m), depth - 1, -high, -best));
    if (v > best) best = v;
    if (best >= high) break;
  }
  return best;
}

const plans = {
  gentle: { deep: 1, time: 200, loose: 60 },
  steady: { deep: 3, time: 900, loose: 6 },
  sharp: { deep: 9, time: 750, loose: 0 },
};

/**
 * Looks one step deeper each round. Call `next()` until it is done, as many times a frame as fit;
 * when `spent()` passes the time of the level, the best move so far counts.
 */
export function* think(
  pos: Position,
  level: Level,
  dice: () => number,
  spent: () => number,
): Generator<void, Move> {
  const { deep, time, loose } = plans[level];
  let list = moves(pos).map((move) => ({ move, score: 0, luck: dice() * loose }));
  for (let depth = 1; depth <= deep; depth++) {
    const round: typeof list = [];
    let best = -WON * 2;
    for (const item of list) {
      const run = slowly(play(pos, item.move), depth - 1, -WON * 2, -(best - loose));
      let step = run.next();
      while (!step.done) {
        if (spent() > time && depth > 1) return list[0].move;
        yield;
        step = run.next();
      }
      const score = -step.value;
      best = Math.max(best, score);
      round.push({ ...item, score });
    }
    list = round.sort((a, b) => b.score + b.luck - a.score - a.luck);
    if (list.length < 2 || Math.abs(list[0].score) >= WON) break;
  }
  return list[0].move;
}
