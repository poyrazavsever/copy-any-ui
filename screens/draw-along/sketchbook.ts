import { covered, type Point, toPath } from "./line";
import { SUBJECTS, type SubjectId } from "./subjects";

/** One line you drew, and the step it belongs to. `d` is the same line, ready to paint. */
export type Stroke = { step: number; points: Point[]; d: string };
/** `step` counts the steps behind you: 6 means the drawing is done. */
export type SketchPage = { id: string; subject: SubjectId; step: number; lines: Stroke[] };

/** So much of a guide has to be followed before the next one comes by itself. */
const ENOUGH = 0.85;

export const stroke = (step: number, points: Point[]): Stroke => ({
  step,
  points,
  d: toPath(points),
});

/** Keeps every line. The next step only comes when the lines went along this guide. */
export function addLine(page: SketchPage, points: Point[]): SketchPage {
  const lines = [...page.lines, stroke(page.step, points)];
  const now = SUBJECTS[page.subject].steps[page.step];
  const here = lines.filter((line) => line.step === page.step).map((line) => line.points);
  const on = now !== undefined && covered(now.guide, here) >= ENOUGH;
  return { ...page, lines, step: on ? page.step + 1 : page.step };
}

/** Takes the last line away and goes back to the step it was drawn in. */
export function undo(page: SketchPage): SketchPage {
  const last = page.lines[page.lines.length - 1];
  return last ? { ...page, step: last.step, lines: page.lines.slice(0, -1) } : page;
}

/** A new page at the end. A page nobody drew on is used first, so the book has no gaps. */
export function newPage(book: SketchPage[], subject: SubjectId): SketchPage[] {
  const used = book.filter((page) => page.lines.length > 0);
  const number = Math.max(0, ...book.map((page) => Number(page.id.slice(1)))) + 1;
  return [...used, { id: `p${number}`, subject, step: 0, lines: [] }];
}
