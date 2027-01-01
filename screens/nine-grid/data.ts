import { type Board, DIGITS, nextStep, read, SEEN, solve } from "./logic";

export type Level = "easy" | "medium" | "hard";
export const LEVELS: { id: Level; name: string }[] = [
  { id: "easy", name: "Easy" },
  { id: "medium", name: "Medium" },
  { id: "hard", name: "Hard" },
];

/** SAMPLE DATA: one puzzle a day in three levels. Each has exactly one solution. */
const PUZZLES: ({ day: number } & Record<Level, string>)[] = [
  {
    day: 10,
    easy: "4.617...8.8.4532.6.....274.2.8....31..3...4..59....8.2.715.....3.4927.8.8...149.3",
    medium: "3.5....8..9..5.1.61.2...5.97.4..68.....5.9.....94..7.59.3...2.82.7.3..5..1....9.3",
    hard: ".2...3..7..62....41...7....43....6...6.3.5.7...1....82....5...16....29..9..7...3.",
  },
  {
    day: 11,
    easy: "2.7.3....5617982...8.........528749..2.1.4.5..749536.........2...8425976....1.5.3",
    medium: "..5837.6....46...7..6....34..27......8.629.7......89..71....6..2...86....3.2751..",
    hard: ".7..64.926..2..7....3.7..4.......8..4...8...7..1.......4..3.1....2..7..313.95..8.",
  },
  {
    day: 12,
    easy: ".....1.6..192.645.7653..1..2.71..69..9.....3..86..92.1..8..7314.734.592..4.8.....",
    medium: "....49..8....537.645....92..8......4.215.436.3......5..72....891.482....5..19....",
    hard: "..1..2..66.9..853.8..5...2..7..........3.9..........4..6...7..3.458..6.17..9..2..",
  },
  {
    day: 13,
    easy: ".5..2378.87.5..63.16.4....5..8...596...9.5...596...2..2....6.59.39..4.62.8539..4.",
    medium: "72...9.58.5.8....2..8.6..79.7...28..8.......4..56...1.54..3.7..1....6.3.26.4...81",
    hard: "...8...23.74......9.....4.7...7..5.1.5.2.1.6.1.8..4...2.9.....4......63.38...2...",
  },
  {
    day: 14,
    easy: ".5823.9.....61..4....8...32.9..531275..1.8..417496..8.78...6....4..81.....5.9486.",
    medium: "43.....6.6.83..4..7.1.8.29.2....7...3...5...6...8....4.45.6.7.2..3..86.9.2.....58",
    hard: "...3...1...65.2.73...6....519..2..5...........7..5..912....1...91.4.56...4...8...",
  },
];

export const MONTH = "May";
export const WEEK = [
  { day: 10, name: "Monday" },
  { day: 11, name: "Tuesday" },
  { day: 12, name: "Wednesday" },
  { day: 13, name: "Thursday" },
  { day: 14, name: "Friday" },
  { day: 15, name: "Saturday" },
  { day: 16, name: "Sunday" },
];
export const TODAY = 14;
export const dayName = (day: number) => WEEK.find((one) => one.day === day)?.name ?? "";

export type Pick = { day: number; level: Level };
export const keyOf = (pick: Pick) => `${pick.day}-${pick.level}`;

/** Pencil marks belong to a field. */
export type Notes = Record<number, number[]>;
type Moment = { board: Board; notes: Notes };
export type Game = Moment & { seconds: number; past: Moment[] };

type Puzzle = { given: Board; solution: Board };
/** Solving takes a moment, so every puzzle is solved once. */
const known = new Map<string, Puzzle>();
export function puzzleOf(pick: Pick): Puzzle {
  const old = known.get(keyOf(pick));
  if (old) return old;
  const given = read(PUZZLES.find((one) => one.day === pick.day)?.[pick.level] ?? "");
  const puzzle = { given, solution: solve(given) };
  known.set(keyOf(pick), puzzle);
  return puzzle;
}

export const freshGame = (pick: Pick): Game => ({
  board: puzzleOf(pick).given,
  notes: {},
  seconds: 0,
  past: [],
});

/** Solved this week, with the seconds it took. */
const SOLVED: [number, Level, number][] = [
  [10, "easy", 402],
  [10, "medium", 871],
  [11, "easy", 377],
  [11, "medium", 925],
  [11, "hard", 1540],
  [12, "easy", 415],
  [13, "easy", 351],
  [13, "medium", 790],
  [14, "easy", 366],
];

export const OPEN: Pick = { day: TODAY, level: "medium" };

/** Today's medium one, begun: some numbers are in and a few fields have pencil marks. */
function begun(): Game {
  const board = [...puzzleOf(OPEN).given];
  for (let count = 0; count < 17; count++) {
    const step = nextStep(board);
    if (step) board[step.field] = step.digit;
  }
  const notes: Notes = {};
  for (let field = 80; field > 0 && Object.keys(notes).length < 4; field--) {
    const fitting = DIGITS.filter(
      (digit) => board[field] === 0 && !(SEEN[field] ?? []).some((one) => board[one] === digit),
    );
    if (fitting.length === 2 || fitting.length === 3) notes[field] = fitting;
  }
  return { board, notes, seconds: 284, past: [] };
}

export const sampleGames = (): Record<string, Game> => ({
  ...Object.fromEntries(
    SOLVED.map(([day, level, seconds]) => [
      `${day}-${level}`,
      { board: puzzleOf({ day, level }).solution, notes: {}, seconds, past: [] },
    ]),
  ),
  [keyOf(OPEN)]: begun(),
});

export const isSolved = (game: Game | undefined, pick: Pick) => {
  if (!game?.board.every(Boolean)) return false;
  const { solution } = puzzleOf(pick);
  return game.board.every((digit, field) => digit === solution[field]);
};

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
