import { words } from "./words";

/*
 * The whole game without a picture. A ladder is a list of words from the start upwards; every step
 * changes one letter, makes a real word and never comes back to a word that was already used.
 */

export type Puzzle = { from: string; to: string; par: number };
export type State = { puzzle: number; rungs: string[]; hints: number };
export type Change = { place: number; letter: string };

/** `par` is the length of the shortest way in steps, as found by `shortest` below. */
export const puzzles: Puzzle[] = [
  { from: "milk", to: "wine", par: 3 },
  { from: "kite", to: "wind", par: 4 },
  { from: "corn", to: "loaf", par: 4 },
  { from: "hill", to: "cave", par: 4 },
  { from: "seed", to: "tree", par: 5 },
  { from: "nest", to: "bird", par: 5 },
  { from: "farm", to: "town", par: 5 },
  { from: "hand", to: "foot", par: 5 },
  { from: "sock", to: "shoe", par: 6 },
  { from: "moon", to: "star", par: 6 },
  { from: "rain", to: "snow", par: 7 },
  { from: "wolf", to: "lamb", par: 8 },
];

/** Longer ways are allowed, up to this many steps more than the shortest one. */
export const SPARE = 4;

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

export const change = (word: string, { place, letter }: Change) =>
  word.slice(0, place) + letter + word.slice(place + 1);

/** Every real word one letter away. */
export function neighbours(word: string): string[] {
  const found: string[] = [];
  for (let place = 0; place < word.length; place++)
    for (const letter of LETTERS) {
      const next = change(word, { place, letter });
      if (next !== word && words.has(next)) found.push(next);
    }
  return found;
}

/** The shortest way up, both ends included, or null. Words in `used` are not stepped on again. */
export function shortest(from: string, to: string, used: readonly string[] = []): string[] | null {
  const before = new Map<string, string>([[from, ""]]);
  for (const word of used) if (word !== from) before.set(word, "");
  let edge = [from];
  while (edge.length) {
    const next: string[] = [];
    for (const word of edge)
      for (const near of neighbours(word)) {
        if (before.has(near)) continue;
        before.set(near, word);
        if (near === to) {
          const way = [near];
          while (way[0] !== from) way.unshift(before.get(way[0]) as string);
          return way;
        }
        next.push(near);
      }
    edge = next;
  }
  return null;
}

export const start = (puzzle: number): State => ({
  puzzle,
  rungs: [puzzles[puzzle].from],
  hints: 0,
});
export const steps = (state: State) => state.rungs.length - 1;
export const now = (state: State) => state.rungs[state.rungs.length - 1];
export const solved = (state: State) => now(state) === puzzles[state.puzzle].to;
export const room = (state: State) => puzzles[state.puzzle].par + SPARE - steps(state);

export type Answer = "ok" | "same" | "used" | "unknown";

/** May this change be the next rung? */
export function judge(state: State, move: Change): Answer {
  const next = change(now(state), move);
  if (next === now(state)) return "same";
  if (!words.has(next)) return "unknown";
  return state.rungs.includes(next) ? "used" : "ok";
}

/** The next change on a shortest way from here, or null when no way is left on this ladder. */
export function hint(state: State): Change | null {
  const way = shortest(now(state), puzzles[state.puzzle].to, state.rungs);
  if (!way || way.length - 1 > room(state)) return null;
  const place = [...way[1]].findIndex((letter, i) => letter !== way[0][i]);
  return { place, letter: way[1][place] };
}

const count = (n: number) => (n === 1 ? "1 step" : `${n} steps`);

/** The result to pass on. It shows which letter changed, never the words in between. */
export function report(state: State): string {
  const { from, to, par } = puzzles[state.puzzle];
  const rows = state.rungs
    .slice(1)
    .map((word, n) =>
      [...word].map((letter, i) => (letter === state.rungs[n][i] ? "○" : "●")).join(" "),
    );
  const help = state.hints ? `, ${state.hints} ${state.hints === 1 ? "hint" : "hints"}` : "";
  return [
    `Word ladder ${state.puzzle + 1}: ${from.toUpperCase()} to ${to.toUpperCase()}`,
    `${count(steps(state))} (shortest ${par})${help}`,
    ...rows.reverse(),
  ].join("\n");
}
