import { arc, byHand, type Point } from "./line";
import type { Shape } from "./measure";
import { type SketchPage, stroke } from "./sketchbook";
import { SUBJECTS, type SubjectId } from "./subjects";

/** A page that somebody drew: how far they came, and how much the hand shook. */
const drawn = (id: string, subject: SubjectId, step: number, shake: number): SketchPage => ({
  id,
  subject,
  step,
  lines: SUBJECTS[subject].steps
    .slice(0, step)
    .map(({ guide }, i) => stroke(i, byHand(guide, shake, i * 1.9 + shake * 3))),
});

/** The book so far. The last page is the one on the table. */
export const BOOK: SketchPage[] = [
  drawn("p1", "pear", 6, 6.4),
  drawn("p2", "cup", 6, 5.2),
  drawn("p3", "pear", 6, 4.3),
  drawn("p4", "bird", 6, 3.1),
  drawn("p5", "cup", 6, 2.4),
  drawn("p6", "pear", 3, 2.6),
];

const square: Point[] = [
  [54, 54],
  [246, 54],
  [246, 246],
  [54, 246],
  [54, 58],
];

/** Shapes drawn before today, oldest first. Their numbers are measured, not written here. */
export const TRIES: Record<Shape, Point[][]> = {
  circle: [9, 6.2, 7.6, 5.4, 4.2].map((shake, i) =>
    byHand(arc(150, 150, 108, 108, 0.76, 1.745), shake, i * 2.1 + 0.6),
  ),
  oval: [8, 6.2, 4.4].map((shake, i) =>
    byHand(arc(150, 150, 124, 76, 0.76, 1.745), shake, i + 1.2),
  ),
  square: [8.5, 6, 6.6, 4].map((shake, i) => byHand(square, shake, i * 1.4 + 2)),
};
