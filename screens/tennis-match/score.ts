/** Tennis scoring, best of three sets with a tie-break at six all. Everything is counted from the list of points. */
export type Side = "a" | "b";
type Pair = Record<Side, number>;

export type Game = {
  /** First set is 0. */
  set: number;
  server: Side;
  winner: Side;
  tiebreak: boolean;
  /** Who won each point. */
  run: Side[];
  /** Games in the set once this one was over. */
  after: Pair;
};

export type Score = {
  /** Games in each set, the one being played last. */
  sets: Pair[];
  games: Game[];
  /** The game being played. */
  run: Side[];
  points: Pair;
  tiebreak: boolean;
  server: Side;
  /** Serves from their own right-hand side. */
  right: boolean;
  /** Player "a" stands at the far end, at the top of the screen. */
  farA: boolean;
  /** The players have just changed ends. */
  changed: boolean;
  winner?: Side;
};

export const other = (side: Side): Side => (side === "a" ? "b" : "a");

/** True when `side` has reached the goal and is two clear. */
const through = (pair: Pair, side: Side, goal: number) =>
  pair[side] >= goal && pair[side] - pair[other(side)] >= 2;

/** Plays all the points. `first` serves the first game; "a" starts at the near end. */
export function play(points: readonly Side[], first: Side): Score {
  const sets: Pair[] = [{ a: 0, b: 0 }];
  const games: Game[] = [];
  const won: Pair = { a: 0, b: 0 };
  let run: Side[] = [];
  let now: Pair = { a: 0, b: 0 };
  let opens = first;
  let farA = false;
  let changed = false;
  let winner: Side | undefined;

  for (const side of points) {
    if (winner) break;
    const set = sets[sets.length - 1] ?? { a: 0, b: 0 };
    const tiebreak = set.a === 6 && set.b === 6;
    changed = false;
    now = { ...now, [side]: now[side] + 1 };
    run.push(side);

    if (!through(now, side, tiebreak ? 7 : 4)) {
      // In a tie-break the ends change after every six points.
      changed = tiebreak && run.length % 6 === 0;
      if (changed) farA = !farA;
      continue;
    }

    set[side] += 1;
    games.push({
      set: sets.length - 1,
      server: opens,
      winner: side,
      tiebreak,
      run,
      after: { ...set },
    });
    run = [];
    now = { a: 0, b: 0 };
    // A tie-break counts as the game of whoever served first in it.
    opens = other(opens);
    const over = tiebreak || through(set, side, 6);
    if (over) won[side] += 1;
    if (won[side] === 2) winner = side;
    // After the first, third, fifth game of each set.
    changed = !winner && (set.a + set.b) % 2 === 1;
    if (changed) farA = !farA;
    if (over && !winner) sets.push({ a: 0, b: 0 });
  }

  const set = sets[sets.length - 1];
  const tiebreak = !winner && set?.a === 6 && set.b === 6;
  // One serve first, then two each.
  const swapped = tiebreak && Math.floor((run.length + 1) / 2) % 2 === 1;
  return {
    sets,
    games,
    run,
    points: now,
    tiebreak,
    server: swapped ? other(opens) : opens,
    right: run.length % 2 === 0,
    farA,
    changed,
    winner,
  };
}

const CALLS = ["0", "15", "30", "40"];

/** What the board shows for one player: 0, 15, 30, 40, Ad, or plain points in a tie-break. */
export function shown({ points, tiebreak }: Score, side: Side) {
  if (tiebreak) return `${points[side]}`;
  if (points[side] > 3 && points[side] > points[other(side)]) return "Ad";
  return CALLS[Math.min(3, points[side])] ?? "40";
}

/** Whether one more point would end the set or the match, and for whom. */
export function chance(points: readonly Side[], first: Side) {
  const now = play(points, first);
  if (now.winner) return undefined;
  for (const side of ["a", "b"] as const) {
    const next = play([...points, side], first);
    if (next.winner) return { side, what: "Match point" };
    if (next.sets.length > now.sets.length) return { side, what: "Set point" };
  }
  return undefined;
}

/** Won against the serve. A tie-break is nobody's serve. */
export const broke = (game: Game) => !game.tiebreak && game.winner !== game.server;

export function totals({ games, run }: Score) {
  const points = [...games.flatMap((game) => game.run), ...run];
  const count = (side: Side) => ({
    points: points.filter((one) => one === side).length,
    games: games.filter((game) => game.winner === side).length,
    breaks: games.filter((game) => game.winner === side && broke(game)).length,
  });
  return { a: count("a"), b: count("b") };
}
