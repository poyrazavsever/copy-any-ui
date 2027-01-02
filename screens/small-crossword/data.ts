export type Way = "across" | "down";
export type Entry = {
  id: string;
  number: number;
  way: Way;
  clue: string;
  word: string;
  /** The squares it runs through, counted from the top left. */
  cells: number[];
};
export type Day = { name: string; seconds?: number };

export const SIDE = 7;

type Puzzle = { rows: string[]; across: Record<number, string>; down: Record<number, string> };

/** Today's puzzle. A dot is no square. The numbers in the squares are worked out from the rows. */
export const puzzle: Puzzle = {
  rows: ["..THE..", ".BEADS.", "VERDICT", "EAR.TEA", "TRADING", ".SCONE.", "..EGG.."],
  across: {
    1: "The first word of this clue",
    4: "Small things on a string",
    6: "The jury’s last word",
    8: "Corn has one, you have two",
    9: "Steeps in a pot",
    10: "Buying and selling for a living",
    12: "Split it. Jam or cream first?",
    13: "Six minutes, if you like it soft",
  },
  down: {
    1: "Houses that share their walls",
    2: "Owned, but not any more",
    3: "Taking out the words you don’t need",
    4: "Three had porridge",
    5: "A small part of an act",
    6: "Your cat remembers this one",
    7: "Game where you’re it",
    11: "Gets up when you say walk",
  },
};

/** What you have written so far. One letter is wrong: Check finds it. */
export const sampleLetters = [
  "       ",
  " BEANS ",
  "VERDICT",
  "EAR TEA",
  "TR     ",
  " S     ",
  "       ",
].flatMap((row) => [...row].map((letter) => letter.trim()));

/** The week, with the time each solved puzzle took. Today's clock starts where you left it. */
export const week: Day[] = [
  { name: "Monday", seconds: 185 },
  { name: "Tuesday", seconds: 252 },
  { name: "Wednesday", seconds: 168 },
  { name: "Thursday", seconds: 336 },
  { name: "Friday", seconds: 219 },
  { name: "Saturday" },
  { name: "Sunday" },
];
export const TODAY = 5;
export const sampleSeconds = 107;

export const answer = puzzle.rows.flatMap((row) => [...row].map((one) => (one === "." ? "" : one)));

/** A square starts a word when nothing stands before it and something behind it. */
function readGrid() {
  const numbers: Record<number, number> = {};
  const entries: Entry[] = [];
  let number = 0;
  const open = (row: number, column: number) =>
    row >= 0 && column >= 0 && column < SIDE && Boolean(answer[row * SIDE + column]);

  for (let at = 0; at < answer.length; at++) {
    const row = Math.floor(at / SIDE);
    const column = at % SIDE;
    if (!answer[at]) continue;
    const ways: Way[] = [];
    if (!open(row, column - 1) && open(row, column + 1)) ways.push("across");
    if (!open(row - 1, column) && open(row + 1, column)) ways.push("down");
    if (ways.length === 0) continue;
    number += 1;
    numbers[at] = number;
    for (const way of ways) {
      const step = way === "across" ? 1 : SIDE;
      const cells = [at];
      for (let next = at + step; answer[next]; next += step) {
        if (way === "across" && next % SIDE === 0) break;
        cells.push(next);
      }
      const word = cells.map((cell) => answer[cell]).join("");
      entries.push({
        id: `${number}-${way}`,
        number,
        way,
        clue: puzzle[way][number] ?? "",
        word,
        cells,
      });
    }
  }
  // All the across words first, then the down ones: the order you step through them.
  entries.sort((a, b) => a.way.localeCompare(b.way) || a.number - b.number);
  return { numbers, entries };
}

export const { numbers, entries } = readGrid();

export const entryAt = (cell: number, way: Way) =>
  entries.find((entry) => entry.way === way && entry.cells.includes(cell));

export const isFilled = (entry: Entry, letters: string[]) =>
  entry.cells.every((cell) => letters[cell]);

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
