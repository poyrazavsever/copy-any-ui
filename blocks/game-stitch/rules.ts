/** Picture logic: runs of one colour, in order; two runs of the same colour keep a gap. */
export type Run = { c: number; n: number };
/** What a square may still hold, one bit each: 1 nothing, 2 first thread, 4 second thread. */
type Known = number[];

export const NOTE = 3;

export function runs(line: number[]): Run[] {
  const out: Run[] = [];
  let before = 0;
  for (const v of line) {
    const c = v === NOTE ? 0 : v;
    if (c && c === before) out[out.length - 1].n++;
    else if (c) out.push({ c, n: 1 });
    before = c;
  }
  return out;
}

export const rowOf = (cells: number[], size: number, r: number) =>
  cells.slice(r * size, (r + 1) * size);
export const colOf = (cells: number[], size: number, c: number) =>
  Array.from({ length: size }, (_, r) => cells[r * size + c]);
export const sameRuns = (a: Run[], b: Run[]) =>
  a.length === b.length && a.every((r, i) => r.c === b[i].c && r.n === b[i].n);

/** Everything each square of a line can be, given the numbers and what is known. */
export function narrow(clue: Run[], known: Known): Known {
  const size = known.length;
  const memo = new Map<number, boolean>();
  const fits = (i: number, k: number, before: number) => {
    const run = clue[k];
    if (!run || run.c === before || i + run.n > size) return false;
    for (let j = i; j < i + run.n; j++) if (!(known[j] & (1 << run.c))) return false;
    return true;
  };
  const ok = (i: number, k: number, before: number): boolean => {
    if (i === size) return k === clue.length;
    const key = (i * 16 + k) * 4 + before;
    const was = memo.get(key);
    if (was !== undefined) return was;
    const can =
      (!!(known[i] & 1) && ok(i + 1, k, 0)) ||
      (fits(i, k, before) && ok(i + clue[k].n, k + 1, clue[k].c));
    memo.set(key, can);
    return can;
  };
  const out: Known = known.map(() => 0);
  const seen = new Set<number>();
  const walk = (i: number, k: number, before: number) => {
    const key = (i * 16 + k) * 4 + before;
    if (i === size || seen.has(key)) return;
    seen.add(key);
    if (known[i] & 1 && ok(i + 1, k, 0)) {
      out[i] |= 1;
      walk(i + 1, k, 0);
    }
    if (fits(i, k, before) && ok(i + clue[k].n, k + 1, clue[k].c)) {
      for (let j = i; j < i + clue[k].n; j++) out[j] |= 1 << clue[k].c;
      walk(i + clue[k].n, k + 1, clue[k].c);
    }
  };
  walk(0, 0, 0);
  return out;
}

const seenAs = (v: number, colours: number) =>
  v === NOTE ? 1 : v ? 1 << v : (1 << (colours + 1)) - 1;

/** A square that follows from the numbers and the stitches that are there. */
export function deduce(cells: number[], goal: number[], size: number, colours: number) {
  let empty: { i: number; v: number; line: string } | null = null;
  for (let turn = 0; turn < 2; turn++)
    for (let l = 0; l < size; l++) {
      const pick = turn ? colOf : rowOf;
      const line = pick(cells, size, l);
      const can = narrow(
        runs(pick(goal, size, l)),
        line.map((v) => seenAs(v, colours)),
      );
      for (let j = 0; j < size; j++) {
        if (line[j]) continue;
        const i = turn ? j * size + l : l * size + j;
        const where = `${turn ? "column" : "row"} ${l + 1}`;
        if (can[j] === 2 || can[j] === 4) return { i, v: can[j] === 2 ? 1 : 2, line: where };
        if (can[j] === 1) empty ??= { i, v: NOTE, line: where };
      }
    }
  return empty;
}
