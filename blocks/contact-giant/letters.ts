/*
 * The seven letters as outlines that know their own size. Width and height can change freely while
 * bars, corners and slits keep their weight, the way a variable font behaves.
 */

type Point = [number, number];
/** Moves a point of the straight letter to where the rubber has it. */
export type Bend = (x: number, y: number) => Point;

export const word = [..."CONTACT"];

const f = (v: number) => v.toFixed(1);

/** Cuts long edges into short ones, so that a straight side can bow. */
function trace(corners: Point[], bend: Bend) {
  let d = "";
  for (const [i, [x, y]] of corners.entries()) {
    const [px, py] = corners[(i || corners.length) - 1];
    const parts = Math.min(14, Math.max(1, Math.ceil(Math.abs(y - py) / 34)));
    for (let k = 1; k <= parts; k++) {
      const [bx, by] = bend(px + ((x - px) * k) / parts, py + ((y - py) * k) / parts);
      d += `${d ? "L" : "M"}${f(bx)} ${f(by)}`;
    }
  }
  return `${d}Z`;
}

/** A quarter turn from angle `from`, in quarters. */
const corner = (cx: number, cy: number, r: number, from: number): Point[] =>
  Array.from({ length: 25 }, (_, i) => {
    const a = ((from + i / 24) * Math.PI) / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

export function outline(letter: string, w: number, h: number, unit: number, bend: Bend) {
  const slit = Math.max(3, unit * 0.062);
  const bar = Math.min(unit * 0.42, h * 0.3);
  const r = Math.min(w * 0.42, unit * 0.36, h * 0.3);
  const mid = w / 2;
  const l = mid - slit / 2;
  const right = mid + slit / 2;
  const go = (...corners: Point[]) => trace(corners, bend);

  if (letter === "C") {
    const m = h * 0.5;
    return go(
      [w, m - slit / 2],
      ...corner(w - r, r, r, 0).map(([x, y]): Point => [x, 2 * r - y]),
      ...corner(r, r, r, 1).map(([x, y]): Point => [x, 2 * r - y]),
      ...corner(r, h - r, r, 2).map(([x, y]): Point => [x, 2 * (h - r) - y]),
      ...corner(w - r, h - r, r, 3).map(([x, y]): Point => [x, 2 * (h - r) - y]),
      [w, m + slit / 2],
      [right, m + slit / 2],
      [right, h - bar],
      [l, h - bar],
      [l, bar],
      [right, bar],
      [right, m - slit / 2],
    );
  }
  if (letter === "O")
    return (
      go(
        ...corner(w - r, h - r, r, 0),
        ...corner(r, h - r, r, 1),
        ...corner(r, r, r, 2),
        ...corner(w - r, r, r, 3),
      ) + go([l, bar], [right, bar], [right, h - bar], [l, h - bar])
    );
  if (letter === "N") {
    const cut = unit * 0.16;
    const a = mid + unit * 0.05;
    const b = mid - unit * 0.05;
    const deep = h * 0.56;
    return go(
      [0, 0],
      [a - cut, 0],
      [a, deep],
      [a, 0],
      [w, 0],
      [w, h],
      [b + cut, h],
      [b, h - deep],
      [b, h],
      [0, h],
    );
  }
  if (letter === "T") {
    const half = w * 0.245;
    return go(
      [0, 0],
      [w, 0],
      [w, bar],
      [mid + half, bar],
      [mid + half, h],
      [mid - half, h],
      [mid - half, bar],
      [0, bar],
    );
  }
  // A: a tapering block, a splinter for the counter, a slit between the feet.
  const top = w * 0.15;
  const beam = h * 0.6;
  const under = beam + bar * 0.55;
  return (
    go(
      [top, 0],
      [w - top, 0],
      [w, h],
      [right + slit * 0.35, h],
      [right, under],
      [l, under],
      [l - slit * 0.35, h],
      [0, h],
    ) + go([mid, bar * 0.95], [right, beam], [l, beam])
  );
}
