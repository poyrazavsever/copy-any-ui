/** One flat shape: colour, path, and a width when it is a line. */
export type Shape = [colour: string, d: string, line?: number];
export type Drawing = {
  size: [number, number];
  /** How deep in the drawing the feet stand. */
  foot: number;
  /** Centimetres that one unit of the drawing is in life. */
  cm: number;
  shapes: Shape[];
};

export const INK = "#1E222B";
export const dot = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
export const eye = (x: number, y: number, r = 2.6): Shape[] => [
  [INK, dot(x, y, r)],
  ["#FFFFFF", dot(x + r * 0.3, y - r * 0.3, r * 0.32)],
];
