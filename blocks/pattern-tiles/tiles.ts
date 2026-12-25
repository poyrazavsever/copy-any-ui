/*
 * How a tile is drawn, and why the pattern always joins up.
 *
 * Corners of the grid belong to two families, like the squares of a chessboard. A tile always has
 * two corners of each family across from each other, and every edge changes colour exactly half way.
 * So any tile fits beside any other: a turn only decides which pair of corners is linked.
 */

export type Rule = "waves" | "houses" | "seeds" | "streets";
export const RULES: Rule[] = ["waves", "houses", "seeds", "streets"];

/** One side of a tile. Colours are places in the palette; `flip` mirrors the drawing. */
export type Face = {
  rule: Rule;
  flip: boolean;
  link: [number, number];
  blob: [number, number];
  /** A small mark in the corner, or -1. Order: the two linked corners, then the two others. */
  eye: [number, number, number, number];
};

/** The recipe of a whole field. Every press writes a new one. */
export type Recipe = { rule: Rule; step: number; x: number; y: number; colors: number[] };

// The piece in the top right corner, on a tile of 100 by 100.
const BLOB: Record<Rule, string> = {
  waves: "M50 0A50 50 0 0 0 100 50V0Z",
  houses: "M50 0L100 50V0Z",
  seeds: "M50 0A50 50 0 0 1 100 50V0Z",
  streets: "M50 0V25H75V50H100V0Z",
};
// The mark, in the top left corner.
const EYE: Record<Rule, string> = {
  waves: "M0 0H25A25 25 0 0 1 0 25Z",
  houses: "M0 0H25L0 25Z",
  seeds: "M0 0H25A25 25 0 0 1 0 25Z",
  streets: "M0 0H25V25H0Z",
};
// The second linked corner, when its colour differs from the first.
const HALF: Record<Rule, string> = {
  waves: "M100 0V100H0Z",
  houses: "M100 0V100H0Z",
  seeds: "M100 0V100H0Z",
  streets: "M50 50H100V100H50Z",
};
const SEED = "M24 24A47 47 0 0 1 76 76A47 47 0 0 1 24 24Z";

/** 1 leaves a piece where it is; the others move it from one corner to another. */
export type Place = "same" | "cross" | "right" | "left";
export const MATRIX: Record<Place, [number, number, number, number, number, number]> = {
  same: [1, 0, 0, 1, 0, 0],
  cross: [-1, 0, 0, -1, 100, 100],
  right: [-1, 0, 0, 1, 100, 0],
  left: [1, 0, 0, -1, 0, 100],
};

export type Part = { d: string; color: number; place: Place };

export function parts(f: Face): Part[] {
  const list: Part[] = [{ d: "M0 0H100V100H0Z", color: f.link[0], place: "same" }];
  if (f.link[1] !== f.link[0]) list.push({ d: HALF[f.rule], color: f.link[1], place: "same" });
  list.push({ d: BLOB[f.rule], color: f.blob[0], place: "same" });
  list.push({ d: BLOB[f.rule], color: f.blob[1], place: "cross" });
  if (f.rule === "seeds") list.push({ d: SEED, color: f.blob[0], place: "same" });
  (["same", "cross", "right", "left"] as const).forEach((place, i) => {
    if (f.eye[i] >= 0) list.push({ d: EYE[f.rule], color: f.eye[i], place });
  });
  return list;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;
export const STEPS = 6;

/** Which way a tile lies, seen from the tile that was pressed. */
function lies(step: number, dx: number, dy: number) {
  const ring = Math.max(Math.abs(dx), Math.abs(dy));
  if (step === 0) return dx < 0 !== dy < 0;
  if (step === 1) return mod(dx, 2) === 0;
  if (step === 2) return mod((dx >> 1) + (dy >> 1), 2) === 0;
  if (step === 3) return (dx < 0 !== dy < 0) !== ring % 4 > 1;
  if (step === 4) return mod(dx + dy, 4) < 2;
  return mod(dy, 2) === 0;
}

/** The colour of a corner and its mark. The first colours are deep, the last ones are light. */
function corner(r: Recipe, x: number, y: number) {
  const dx = x - r.x;
  const dy = y - r.y;
  const deep = mod(x + y, 2) === 0;
  const half = Math.max(1, Math.floor(r.colors.length / 2));
  const mine = deep ? r.colors.slice(0, half) : r.colors.slice(half);
  const other = deep ? r.colors.slice(half) : r.colors.slice(0, half);
  const away = Math.abs(dx) + Math.abs(dy);
  const at = [away >> 1, (dx + dy) >> 1, dy, (away + 1) >> 2, (dx - dy) >> 1, dx][r.step];
  const marked = mod(dx + (dy >> 1), 2) === 0 && mod(dy + (dx >> 1), 3) === 0;
  return {
    color: mine[mod(at, mine.length)],
    eye: marked ? other[mod(at + 1, other.length)] : -1,
  };
}

export function face(r: Recipe, x: number, y: number, turned: boolean): Face {
  const flip = lies(r.step, x - r.x, y - r.y) !== turned;
  const [nw, ne, se, sw] = [
    corner(r, x, y),
    corner(r, x + 1, y),
    corner(r, x + 1, y + 1),
    corner(r, x, y + 1),
  ];
  const [a, b, c, d] = flip ? [ne, sw, nw, se] : [nw, se, ne, sw];
  return {
    rule: r.rule,
    flip,
    link: [a.color, b.color],
    blob: [c.color, d.color],
    eye: [a.eye, b.eye, c.eye, d.eye],
  };
}

/** The field as a finished drawing, one group for every tile. */
export function toSvg(
  cols: number,
  rows: number,
  at: (x: number, y: number) => Face,
  ink: string[],
) {
  let body = "";
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const f = at(x, y);
      const where = f.flip
        ? `matrix(-1 0 0 1 ${x * 100 + 100} ${y * 100})`
        : `translate(${x * 100} ${y * 100})`;
      body += `<g transform="${where}">`;
      for (const p of parts(f)) {
        const move = p.place === "same" ? "" : ` transform="matrix(${MATRIX[p.place].join(" ")})"`;
        body += `<path d="${p.d}" fill="${ink[p.color]}"${move}/>`;
      }
      body += "</g>\n";
    }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * 100} ${rows * 100}" width="${cols * 100}" height="${rows * 100}">\n${body}</svg>\n`;
}
