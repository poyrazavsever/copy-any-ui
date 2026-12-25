/**
 * The bridge as a pin-jointed frame: 12 bays of deck, an arch above it, posts and one diagonal
 * per bay. Solved once for a unit load on every deck joint; any other load is a mix of those.
 */
export const SPAN = 58;
export const BAYS = 12;
const RISE = 8.4;
const E_MOD = 210e9;

export type Joint = { x: number; y: number };
export type Bar = { a: number; b: number; kind: "deck" | "arch" | "post" | "brace" };

export const joints: Joint[] = [];
export const bars: Bar[] = [];

const deck = (i: number) => i;
const top = (i: number) => (i === 0 ? deck(0) : i === BAYS ? deck(BAYS) : BAYS + i);

for (let i = 0; i <= BAYS; i++) joints.push({ x: (SPAN / BAYS) * i, y: 0 });
for (let i = 1; i < BAYS; i++) {
  const t = i / BAYS;
  joints.push({ x: SPAN * t, y: RISE * 4 * t * (1 - t) });
}
for (let i = 0; i < BAYS; i++) {
  bars.push({ a: deck(i), b: deck(i + 1), kind: "deck" });
  bars.push({ a: top(i), b: top(i + 1), kind: "arch" });
  if (i) bars.push({ a: deck(i), b: top(i), kind: "post" });
  if (i && i < BAYS - 1)
    bars.push(
      i < BAYS / 2
        ? { a: top(i), b: deck(i + 1), kind: "brace" }
        : { a: deck(i), b: top(i + 1), kind: "brace" },
    );
}

const area = { deck: 0.0125, arch: 0.014, post: 0.0045, brace: 0.0032 };
const size = joints.length * 2;

function solve() {
  const k = Array.from({ length: size }, () => new Float64Array(size + BAYS + 1));
  const run = bars.map(({ a, b, kind }) => {
    const dx = joints[b].x - joints[a].x;
    const dy = joints[b].y - joints[a].y;
    const l = Math.hypot(dx, dy);
    return {
      at: [a * 2, a * 2 + 1, b * 2, b * 2 + 1],
      v: [-dx / l, -dy / l, dx / l, dy / l],
      s: (E_MOD * area[kind]) / l,
    };
  });
  for (const { at, v, s } of run)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k[at[i]][at[j]] += s * v[i] * v[j];
  for (let i = 0; i <= BAYS; i++) k[deck(i) * 2 + 1][size + i] = -1;
  // Left end pinned, right end on a roller.
  for (const fix of [0, 1, deck(BAYS) * 2 + 1]) {
    k[fix].fill(0);
    for (const row of k) row[fix] = 0;
    k[fix][fix] = 1;
  }
  for (let c = 0; c < size; c++) {
    let p = c;
    for (let r = c + 1; r < size; r++) if (Math.abs(k[r][c]) > Math.abs(k[p][c])) p = r;
    [k[c], k[p]] = [k[p], k[c]];
    for (let r = 0; r < size; r++) {
      if (r === c || !k[r][c]) continue;
      const f = k[r][c] / k[c][c];
      for (let q = c; q < size + BAYS + 1; q++) k[r][q] -= f * k[c][q];
    }
  }
  return Array.from({ length: BAYS + 1 }, (_, i) => {
    const move = Float64Array.from({ length: size }, (_, r) => k[r][size + i] / k[r][r]);
    const force = run.map(({ at, v, s }) => s * at.reduce((sum, q, j) => sum + v[j] * move[q], 0));
    return { move, force };
  });
}

const unit = solve();

/** Movement (m) of every joint and force (N, plus is pull) in every bar for loads on the deck. */
export function carry(loads: { x: number; n: number }[]) {
  const move = new Float64Array(size);
  const force = new Float64Array(bars.length);
  for (const { x, n } of loads) {
    const at = (x / SPAN) * BAYS;
    if (at <= 0 || at >= BAYS) continue;
    const i = Math.floor(at);
    for (const [j, share] of [
      [i, 1 - (at - i)],
      [i + 1, at - i],
    ]) {
      for (let q = 0; q < size; q++) move[q] += unit[j].move[q] * share * n;
      for (let q = 0; q < bars.length; q++) force[q] += unit[j].force[q] * share * n;
    }
  }
  return { move, force };
}
