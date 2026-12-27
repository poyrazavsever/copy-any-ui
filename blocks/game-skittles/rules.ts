/*
 * Ten throws each. A point for every pin that falls; what is left standing waits for the same
 * player's next ball. Whoever clears the set gets a bonus and nine new pins.
 */

export const THROWS = 10;
export const CLEARED = 3;
export const AT_ONCE = 9;

export type Score = { pins: number; bonus: number };
export type Player = { throws: Score[]; up: boolean[] };
export type Match = { players: Player[]; turn: number };

export const fullSet = () => Array<boolean>(9).fill(true);
export const newMatch = (players: number): Match => ({
  players: Array.from({ length: players }, () => ({ throws: [], up: fullSet() })),
  turn: 0,
});
export const total = (p: Player) => p.throws.reduce((sum, t) => sum + t.pins + t.bonus, 0);
export const isOver = (m: Match) => m.players.every((p) => p.throws.length === THROWS);

/** Writes down a throw. `up` says which pins stand after it. */
export function score(m: Match, up: boolean[]): Match {
  if (isOver(m)) return m;
  const me = m.players[m.turn];
  const now = me.up.map((was, i) => was && up[i]);
  const before = me.up.filter(Boolean).length;
  const after = now.filter(Boolean).length;
  const bonus = after > 0 ? 0 : before === 9 ? AT_ONCE : CLEARED;
  const next = {
    throws: [...me.throws, { pins: before - after, bonus }],
    up: after > 0 ? now : fullSet(),
  };
  return {
    players: m.players.map((p, i) => (i === m.turn ? next : p)),
    turn: (m.turn + 1) % m.players.length,
  };
}

/** Index of the winner, -1 for a tie, or null while the match runs or with one player. */
export function winner(m: Match) {
  if (!isOver(m) || m.players.length < 2) return null;
  const [a, b] = m.players.map(total);
  return a === b ? -1 : a > b ? 0 : 1;
}
