import type { Pt } from "./geometry";
import type { PieceId } from "./puzzles";

/*
 * What a finished shape does for a moment. Each part gets a small move in the coordinates the
 * shape was drawn in; `e` swells from 0 to 1 and back, so every shape starts and ends whole.
 */
export const SHOW = 3000;

type Move = (p: Pt) => Pt;
const slide =
  (x: number, y: number): Move =>
  (p) => [p[0] + x, p[1] + y];
const turn =
  (cx: number, cy: number, a: number): Move =>
  ([x, y]) => [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  ];
const grow =
  (cx: number, cy: number, sx: number, sy: number): Move =>
  ([x, y]) => [cx + (x - cx) * sx, cy + (y - cy) * sy];

const wave = (t: number, times: number, late = 0) => Math.sin((t * times - late) * Math.PI * 2);
const is = (id: PieceId, ...some: PieceId[]) => some.includes(id);

export function alive(shape: string, id: PieceId, t: number): Move[] {
  const e = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) ** 0.6;
  switch (shape) {
    case "boat": {
      const all = [
        turn(2, 1, 0.075 * wave(t, 3) * e),
        slide(1.15 * wave(t, 1) * e, 0.13 * wave(t, 3, 0.2) * e),
      ];
      return is(id, "m", "l1", "l2")
        ? [grow(Math.SQRT2, 0, 1 + 0.09 * wave(t, 3, 0.35) * e, 1), ...all]
        : all;
    }
    case "duck": {
      const all = [
        turn(2, 0.5, 0.05 * wave(t, 3) * e),
        slide(-0.7 * wave(t, 1) * e, 0.1 * wave(t, 3, 0.2) * e),
      ];
      if (id === "m") return [grow(2, 0, 1, 1 + 0.55 * wave(t, 6) * e), ...all];
      if (id === "s1") return [turn(3, 0, 0.32 * wave(t, 8) * e), ...all];
      if (is(id, "p", "q", "s2"))
        return [turn(0.5, 0, -0.13 * (1 - Math.cos(t * 12.57)) * e), ...all];
      return all;
    }
    case "house": {
      if (id === "p")
        return [
          slide(0.45 * wave(t, 1.5) * e, -0.65 * e),
          turn(3.5, -0.6, 0.25 * wave(t, 1.5, 0.2) * e),
        ];
      const hop = Math.abs(wave(t, 1.5)) * e;
      if (is(id, "l1", "l2")) return [slide(0, -0.55 * hop)];
      return [grow(2.5, 3, 1 + 0.05 * wave(t, 3) * e, 1 - 0.06 * wave(t, 3) * e)];
    }
    case "swallow": {
      const all = [slide(0.6 * wave(t, 1) * e, -0.35 * wave(t, 2) * e)];
      const beat = 1 - 0.38 * (1 - Math.cos(t * Math.PI * 2 * 5)) * e;
      if (id === "l1") return [grow(0, 0, 1, beat), ...all];
      if (id === "l2") return [grow(0, 1, 1, beat), ...all];
      if (id === "m") return [turn(-1, 0, 0.16 * wave(t, 5) * e), ...all];
      return all;
    }
    case "fox": {
      if (id === "p") return [turn(3 + Math.SQRT2, 3, -0.42 * (1 - Math.cos(t * 18.85)) * 0.5 * e)];
      const nod = [turn(1.3, 1, -0.1 * wave(t, 2) * e)];
      if (id === "s1") return [grow(0.5, 0, 1, 1 - 0.4 * Math.max(0, wave(t, 5)) * e), ...nod];
      if (id === "s2") return [grow(1.5, 0, 1, 1 - 0.4 * Math.max(0, wave(t, 5, 0.5)) * e), ...nod];
      return id === "m" ? nod : [];
    }
    case "whale": {
      const all = [
        turn(2, 0.5, 0.05 * wave(t, 2) * e),
        slide(-0.6 * wave(t, 1) * e, 0.16 * wave(t, 2, 0.2) * e),
      ];
      if (id === "p")
        return [grow(2, -1.2, 1, 1 + 0.2 * wave(t, 4) * e), slide(0, -0.12 * e), ...all];
      if (id === "m") return [grow(4, 0, 1 - 0.32 * (1 - Math.cos(t * 25.1)) * e, 1), ...all];
      return all;
    }
    case "turtle": {
      const all = [slide(0.55 * wave(t, 1) * e, 0)];
      const step = (late: number) => grow(2, 2, 1, 1 - 0.32 * (1 + wave(t, 4, late)) * e);
      if (id === "s1") return [step(0), ...all];
      if (id === "m") return [step(0.33), ...all];
      if (id === "s2") return [step(0.66), ...all];
      if (id === "q") return [slide(0.16 * wave(t, 2) * e, -0.14 * wave(t, 2) * e), ...all];
      if (id === "p") return [turn(0, 2, 0.2 * wave(t, 4) * e), ...all];
      return [slide(0, 0.05 * wave(t, 4) * e), ...all];
    }
    default: {
      // up, a breath at the top, and down again on the flame
      const up = -0.85 * e ** 2.2;
      const all = [slide(0.035 * wave(t, 19) * e, up)];
      if (id === "p")
        return [grow(0, 3, 1 - 0.1 * wave(t, 11) * e, 1 + 0.42 * wave(t, 9) * e), ...all];
      if (id === "q") return [grow(0, 2, 1 + 0.12 * wave(t, 9) * e, 1), ...all];
      return all;
    }
  }
}
