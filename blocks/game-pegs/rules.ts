/*
 * Peg solitaire on the English board: 33 holes in a cross. A peg jumps over a neighbour, straight
 * and never slantwise, into the empty hole behind it; the neighbour is taken off.
 */

export type Hole = { r: number; c: number };
export type Jump = { from: number; over: number; to: number };
/** One entry for each hole, true when a peg stands in it. */
export type Board = boolean[];

const inside = (r: number, c: number) =>
  r >= 0 && r < 7 && c >= 0 && c < 7 && ((r > 1 && r < 5) || (c > 1 && c < 5));

export const holes: Hole[] = Array.from({ length: 49 }, (_, i) => ({
  r: Math.floor(i / 7),
  c: i % 7,
})).filter((h) => inside(h.r, h.c));

export const at = (r: number, c: number) => holes.findIndex((h) => h.r === r && h.c === c);
export const CENTRE = at(3, 3);

export const ways = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
] as const;

export const jumps: Jump[] = holes.flatMap(({ r, c }, from) =>
  ways
    .filter(([y, x]) => inside(r + 2 * y, c + 2 * x))
    .map(([y, x]) => ({ from, over: at(r + y, c + x), to: at(r + 2 * y, c + 2 * x) })),
);

export const can = (b: Board, j: Jump) => b[j.from] && b[j.over] && !b[j.to];
export const open = (b: Board) => jumps.filter((j) => can(b, j));
export const count = (b: Board) => b.filter(Boolean).length;
export const play = (b: Board, j: Jump): Board =>
  b.map((v, i) => (i === j.to ? true : i === j.from || i === j.over ? false : v));

const draw = (rows: string) => holes.map((h) => rows.split("/")[h.r][h.c] === "o");

export type Puzzle = { id: string; name: string; board: Board };
export const puzzles: Puzzle[] = [
  {
    id: "cross",
    name: "Six",
    board: draw("......./...o.../..ooo../...o.../...o.../......./......."),
  },
  {
    id: "steps",
    name: "Sixteen",
    board: draw("......./...o.../..ooo../.ooooo./ooooooo/......./......."),
  },
  { id: "full", name: "All 32", board: holes.map((_, i) => i !== CENTRE) },
];

/* ---------- solver ---------- */

const LOW = 17;
const bits = (list: number[]) => {
  let a = 0;
  let b = 0;
  for (const i of list) {
    if (i < LOW) a |= 1 << i;
    else b |= 1 << (i - LOW);
  }
  return [a, b] as const;
};
const masks = jumps.map((j) => {
  const [ma, mb] = bits([j.from, j.over]);
  const [ta, tb] = bits([j.to]);
  return { ma, mb, ta, tb, fa: ma | ta, fb: mb | tb };
});

/**
 * Every jump changes all three colours of a slanted three-colouring by one, so their odd and even
 * pattern decides which last holes are possible. An empty list proves that one peg is out of reach.
 */
export function lastHoles(b: Board): number[] {
  const tint = (list: number[], slant: 1 | -1) => {
    const n = [0, 0, 0];
    for (const i of list) n[(holes[i].r + slant * holes[i].c + 9) % 3]++;
    return n.map((v) => v % 2);
  };
  const list = b.flatMap((v, i) => (v ? [i] : []));
  const same = (p: number[], q: number[]) =>
    p.every((v, i) => v === q[i]) || p.every((v, i) => v !== q[i]);
  return holes.flatMap((_, i) =>
    same(tint(list, 1), tint([i], 1)) && same(tint(list, -1), tint([i], -1)) ? [i] : [],
  );
}

export type Found = { path: Jump[] } | "never" | "unsure";

/** A last jump that ends at the rim can often be turned round to end in the middle. */
function tidy(start: Board, path: Jump[]) {
  const before = path.slice(0, -1).reduce(play, start);
  const middle = open(before).find((j) => j.to === CENTRE);
  return middle ? [...path.slice(0, -1), middle] : path;
}

/**
 * Looks for a way down to a single peg. A generator, so that the page can give it a few
 * milliseconds at a time. "never" is only said when everything has been tried, "unsure" when the
 * search was cut short.
 */
export function* solve(board: Board, most = 700_000): Generator<undefined, Found> {
  if (count(board) === 1) return { path: [] };
  if (!lastHoles(board).length) return "never";
  const [a0, b0] = bits(board.flatMap((v, i) => (v ? [i] : [])));
  /* Two orders of trying: where one gets lost for long, the other is often quick. */
  for (const order of [1, -1]) {
    const dead = new Set<number>();
    const path: number[] = [];
    const stack = [{ a: a0, b: b0, next: 0 }];
    let steps = 0;
    while (stack.length && dead.size <= most) {
      const top = stack[stack.length - 1];
      let went = false;
      while (top.next < masks.length) {
        const n = top.next++;
        const k = order > 0 ? n : masks.length - 1 - n;
        const m = masks[k];
        if ((top.a & m.fa) !== m.ma || (top.b & m.fb) !== m.mb) continue;
        const a = top.a ^ m.fa;
        const b = top.b ^ m.fb;
        const single = (a & (a - 1)) === 0 && (b & (b - 1)) === 0 && (a === 0 || b === 0);
        if (single)
          return {
            path: tidy(
              board,
              [...path, k].map((i) => jumps[i]),
            ),
          };
        const key = a * 65536 + b;
        if (dead.has(key)) continue;
        dead.add(key);
        path.push(k);
        stack.push({ a, b, next: 0 });
        went = true;
        break;
      }
      if (++steps % 1500 === 0) yield;
      if (went) continue;
      stack.pop();
      path.pop();
    }
    if (!stack.length) return "never";
  }
  return "unsure";
}
