import { NAMES } from "./data";
import { broke, chance, type Game, other, play, type Score, type Side } from "./score";

const WORDS = ["Love", "Fifteen", "Thirty", "Forty"];

/** What the umpire would say now. The server's points come first. */
export function call(score: Score) {
  const { points, server, winner, run, tiebreak, games, sets } = score;
  if (winner) return `${NAMES[winner]} wins`;
  if (tiebreak) return "Tie-break";
  const last = games[games.length - 1];
  if (run.length === 0) {
    if (!last) return "Ready to play";
    return `${last.set < sets.length - 1 ? "Set" : "Game"} ${NAMES[last.winner]}`;
  }
  const mine = points[server];
  const yours = points[other(server)];
  if (mine >= 3 && yours >= 3) {
    if (mine === yours) return "Deuce";
    return `Advantage ${NAMES[mine > yours ? server : other(server)]}`;
  }
  if (mine === yours) return `${WORDS[mine]} all`;
  return `${WORDS[mine]} ${WORDS[yours]?.toLowerCase()}`;
}

/** The line under the call: only what the players must know now. */
export function hint(points: Side[], first: Side) {
  const score = play(points, first);
  if (score.winner) {
    return score.sets.map((set) => `${set.a}–${set.b}`).join(", ");
  }
  const big = chance(points, first);
  const serves = `${NAMES[score.server]} serves`;
  if (score.changed) return `Change ends. ${big ? `${big.what} ${NAMES[big.side]}` : serves}`;
  if (big) return `${big.what} ${NAMES[big.side]}`;
  if (points.length === 0) return serves;
  return "Tap the half that won";
}

/** How a game went, in a few words. */
export function story(game: Game) {
  const name = NAMES[game.winner];
  const lost = game.run.filter((side) => side !== game.winner).length;
  if (game.tiebreak) return `Tie-break to ${name}, ${game.run.length - lost}–${lost}`;
  const how = broke(game) ? "broke" : "held";
  return `${name} ${how} ${["to love", "to 15", "to 30"][lost] ?? "after deuce"}`;
}
