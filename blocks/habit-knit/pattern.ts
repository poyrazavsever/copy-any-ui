import { PANEL } from "./data";

export const PATTERNS = ["Zigzag", "Seeds", "Blocks", "Plain"] as const;
export type Pattern = (typeof PATTERNS)[number];

/** Is this stitch worked in the second tone? Rows count from the cast-on edge. */
export function isDeep(pattern: Pattern, row: number, column: number, habit: number) {
  const c = habit % 2 ? PANEL - 1 - column : column;
  const mirrored = Math.min(c, PANEL - 1 - c);
  switch (pattern) {
    case "Zigzag":
      return (row + mirrored) % 7 < 2;
    case "Seeds":
      return row % 4 === 1 ? c % 5 === 1 : row % 4 === 3 && c % 5 === 4;
    case "Blocks":
      return (Math.floor(row / 5) + Math.floor(c / 5)) % 2 === 1;
    case "Plain":
      return false;
  }
}
