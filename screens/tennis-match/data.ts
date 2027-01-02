import { LIVE, type Match, PAST } from "./matches";
import { play, type Side } from "./score";

export { LIVE, type Match, PAST };

/** The two friends. "a" is always written first, on the left. */
export const NAMES: Record<Side, string> = { a: "Jonna", b: "Bram" };

/** The points of a match in one row. */
export const pointsOf = (match: Match): Side[] =>
  [...match.sets.join("")].filter((one): one is Side => one === "a" || one === "b");

/** Points back into a match, to keep it. */
export function matchOf(id: string, day: string, first: Side, points: Side[]): Match {
  const { sets, games, run } = play(points, first);
  const rows = sets.map((_, set) => {
    const played = games.filter((game) => game.set === set).map((game) => game.run.join(""));
    return [...played, ...(set === sets.length - 1 ? [run.join("")] : [])].join(" ").trim();
  });
  return { id, day, first, sets: rows };
}
