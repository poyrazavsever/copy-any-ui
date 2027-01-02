import { type Detail, PLAYERS, type Scores } from "./data";
import { HOLES } from "./holes";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const inWords = (count: number) => WORDS[count] ?? String(count);

export const listed = (words: (string | number)[]) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/** Strokes so far, the par of the holes they were played on, and the difference. */
export function sumOf(row: (number | undefined)[] = []) {
  let strokes = 0;
  let par = 0;
  let holes = 0;
  HOLES.forEach((hole, index) => {
    const own = row[index];
    if (own === undefined) return;
    strokes += own;
    par += hole.par;
    holes += 1;
  });
  return { strokes, par, holes, over: strokes - par };
}

export const signed = (over: number) => (over === 0 ? "Par" : over > 0 ? `+${over}` : `−${-over}`);

/** Who is ahead, against par, so it also holds while a hole is half written down. */
export function leading(scores: Scores) {
  const all = PLAYERS.map((player) => ({ ...player, ...sumOf(scores[player.id]) }));
  const over = all.every((one) => one.holes === HOLES.length);
  const [first, second] = [...all].sort((a, b) => a.over - b.over);
  if (!first || !second) return "";
  const ahead = all.filter((one) => one.over === first.over);
  if (ahead.length === all.length) return over ? "All square" : "All level";
  const names = listed(ahead.map((one) => one.name));
  if (ahead.length > 1) return `${names} ${over ? "tie" : "lead"}`;
  const verb = over ? "win" : "lead";
  const by = inWords(second.over - first.over);
  return `${names} ${first.id === PLAYERS[0]?.id ? verb : `${verb}s`} by ${by}`;
}

/** The first empty box: hole by hole, player by player. */
export function nextEmpty(scores: Scores) {
  for (const hole of HOLES) {
    const player = PLAYERS.find((one) => scores[one.id]?.[hole.number - 1] === undefined);
    if (player) return { hole: hole.number, player: player.id };
  }
  return undefined;
}

/**
 * Par is two putts plus the strokes to reach the green. What goes beyond that is lost in one of
 * three ways, what stays below is won back: lost minus won is always your score against par.
 */
export function lostOf(row: (number | undefined)[] = [], details: (Detail | undefined)[]) {
  const ways = { putts: [] as number[], long: [] as number[], water: [] as number[] };
  const won: number[] = [];
  const note = (list: number[], hole: number, strokes: number) => {
    for (let count = 0; count < Math.abs(strokes); count += 1)
      (strokes > 0 ? list : won).push(hole);
  };
  HOLES.forEach((hole, index) => {
    const strokes = row[index];
    if (strokes === undefined) return;
    const known = details[index];
    // A score typed on the card has no story: take two putts and a dry ball.
    const fits = known && known.putts + known.water < strokes;
    const { putts, water } = fits ? known : { putts: Math.min(2, strokes - 1), water: 0 };
    note(ways.putts, hole.number, putts - 2);
    note(ways.water, hole.number, water);
    note(ways.long, hole.number, strokes - putts - water - (hole.par - 2));
  });
  return { ...ways, won };
}
