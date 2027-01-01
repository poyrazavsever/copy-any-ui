/** The rules of the game. A board is 81 numbers, row by row, 0 is an empty field. */
export type Board = number[];

const NINE = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export type Unit = { kind: "box" | "row" | "column"; fields: number[] };

/** Boxes first: that is where people look first. */
export const UNITS: Unit[] = [
  ...NINE.map(
    (box): Unit => ({
      kind: "box",
      fields: NINE.map(
        (at) => (Math.floor(box / 3) * 3 + Math.floor(at / 3)) * 9 + (box % 3) * 3 + (at % 3),
      ),
    }),
  ),
  ...NINE.map((row): Unit => ({ kind: "row", fields: NINE.map((at) => row * 9 + at) })),
  ...NINE.map((column): Unit => ({ kind: "column", fields: NINE.map((at) => at * 9 + column) })),
];

const UNITS_OF = Array.from({ length: 81 }, (_, field) =>
  UNITS.filter((unit) => unit.fields.includes(field)),
);

/** Every field in the same row, column and box. */
export const SEEN = UNITS_OF.map((units, field) => [
  ...new Set(units.flatMap((unit) => unit.fields).filter((other) => other !== field)),
]);

export const read = (text: string): Board => [...text].map((sign) => Number(sign) || 0);

const may = (board: Board, field: number, digit: number) =>
  board[field] === 0 && !(SEEN[field] ?? []).some((other) => board[other] === digit);

export type Step =
  /** In this box, row or column only one field is left for the number. */
  | { kind: "place"; unit: Unit; digit: number; field: number }
  /** Everything around this field leaves only one number for it. */
  | { kind: "only"; digit: number; field: number };

/** The next step a person can see. Every puzzle here can be solved with these two alone. */
export function nextStep(board: Board): Step | null {
  for (const unit of UNITS) {
    for (const digit of DIGITS) {
      const places = unit.fields.filter((field) => may(board, field, digit));
      const field = places[0];
      if (places.length === 1 && field !== undefined) return { kind: "place", unit, digit, field };
    }
  }
  for (let field = 0; field < 81; field++) {
    const fitting = DIGITS.filter((digit) => may(board, field, digit));
    const digit = fitting[0];
    if (fitting.length === 1 && digit) return { kind: "only", digit, field };
  }
  return null;
}

export function solve(puzzle: Board): Board {
  const board = [...puzzle];
  for (let step = nextStep(board); step; step = nextStep(board)) board[step.field] = step.digit;
  return board;
}

/** Boxes, rows and columns that are full and right, as far as the field belongs to them. */
export const filledBy = (board: Board, solution: Board, field: number) =>
  (UNITS_OF[field] ?? []).filter((unit) =>
    unit.fields.every((one) => board[one] === solution[one]),
  );
