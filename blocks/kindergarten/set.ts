import { outline, type Paint, type Piece, radius, type Shape } from "./blocks";
import { circle, column, prism, sphere } from "./mesh";
import type { Item, Painter } from "./painter";

/* Hands the pieces of the box to the painter. */

const all: Shape[] = ["cube", "brick", "plank", "beam", "arch", "gable", "roof"];

export function loadShapes(painter: Painter) {
  for (const shape of all) {
    const pts = outline[shape];
    if (pts) painter.add(shape, prism(pts, 1));
  }
  painter.add("column", column(0.4, 2));
  painter.add("wheel", prism(circle(radius.wheel ?? 0.5), 0.7));
  painter.add("ball", sphere(radius.ball ?? 0.6));
}

export type Paints = Record<Paint, string>;

export const dress = (piece: Piece, paints: Paints): Omit<Item, "x" | "y"> => ({
  mesh: piece.shape,
  colour: paints[piece.paint],
  bare: piece.paint === "maple",
  upright: piece.shape === "column",
  stripe: piece.shape === "ball",
});

/** The paints as the page's own custom properties say them. */
export function paintsOf(el: Element): Paints & { shade: string } {
  const css = getComputedStyle(el);
  const read = (name: string) => css.getPropertyValue(`--page-${name}`).trim();
  return {
    red: read("red"),
    yellow: read("yellow"),
    blue: read("blue"),
    green: read("green"),
    maple: read("maple"),
    shade: read("shade"),
  };
}
