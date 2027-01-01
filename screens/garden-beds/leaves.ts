import type { VegId } from "./vegetables";

type Ring = {
  color: string;
  /** The same plant a shade darker, for every second one, so neighbours stay apart. */
  dark: string;
  leaves: number;
  /** Where a leaf begins and ends, and how wide it is; the plant reaches to 1. */
  from: number;
  to: number;
  wide: number;
  /** Turns the ring, in degrees. */
  turn?: number;
  /** Leaves only to both sides, as leeks grow. */
  flat?: boolean;
};

/** Each plant as you see it from above. `reach` is half its width in centimetres. */
export const PLANTS: Record<VegId, { reach: number; rings: Ring[] }> = {
  carrot: {
    reach: 9,
    rings: [
      { color: "#4FB155", dark: "#3A9645", leaves: 9, from: 0, to: 1, wide: 0.1 },
      { color: "#7CCB6A", dark: "#62B658", leaves: 7, from: 0, to: 0.62, wide: 0.08, turn: 25 },
    ],
  },
  beet: {
    reach: 13,
    rings: [
      { color: "#3C8F45", dark: "#2F7B3B", leaves: 6, from: 0.1, to: 1, wide: 0.3 },
      { color: "#C2185B", dark: "#C2185B", leaves: 6, from: 0, to: 0.82, wide: 0.05 },
    ],
  },
  kale: {
    reach: 23,
    rings: [
      { color: "#3E8271", dark: "#3E8271", leaves: 9, from: 0.1, to: 1, wide: 0.34 },
      { color: "#5BA38C", dark: "#5BA38C", leaves: 8, from: 0.05, to: 0.76, wide: 0.28, turn: 20 },
      { color: "#8CCAB0", dark: "#8CCAB0", leaves: 6, from: 0, to: 0.46, wide: 0.2 },
    ],
  },
  pea: {
    reach: 11,
    rings: [
      { color: "#8BCB4B", dark: "#6FB53C", leaves: 6, from: 0.15, to: 1, wide: 0.36 },
      { color: "#C0E58A", dark: "#A9D870", leaves: 4, from: 0, to: 0.5, wide: 0.2, turn: 30 },
    ],
  },
  onion: {
    reach: 11,
    rings: [{ color: "#8ED0A0", dark: "#6FBC88", leaves: 7, from: 0, to: 1, wide: 0.12 }],
  },
  courgette: {
    reach: 44,
    rings: [
      { color: "#2F8A3E", dark: "#2F8A3E", leaves: 8, from: 0.16, to: 1, wide: 0.38 },
      { color: "#4FAE50", dark: "#4FAE50", leaves: 6, from: 0.1, to: 0.68, wide: 0.28, turn: 24 },
      { color: "#FFC21A", dark: "#FFC21A", leaves: 5, from: 0, to: 0.3, wide: 0.1 },
    ],
  },
  lettuce: {
    reach: 14,
    rings: [
      { color: "#8CCB3F", dark: "#8CCB3F", leaves: 8, from: 0, to: 1, wide: 0.42 },
      { color: "#B7E26A", dark: "#B7E26A", leaves: 7, from: 0, to: 0.72, wide: 0.34, turn: 25 },
      { color: "#DFF5A6", dark: "#DFF5A6", leaves: 5, from: 0, to: 0.42, wide: 0.22 },
    ],
  },
  radish: {
    reach: 7.5,
    rings: [
      { color: "#55B84E", dark: "#419F41", leaves: 5, from: 0.1, to: 1, wide: 0.3 },
      { color: "#E5265F", dark: "#E5265F", leaves: 6, from: 0, to: 0.3, wide: 0.2 },
    ],
  },
  bean: {
    reach: 14,
    rings: [
      { color: "#4BA84A", dark: "#3A933D", leaves: 3, from: 0.1, to: 1, wide: 0.5 },
      { color: "#7DC968", dark: "#67B757", leaves: 3, from: 0, to: 0.66, wide: 0.34, turn: 60 },
    ],
  },
  leek: {
    reach: 14,
    rings: [
      { color: "#6FB09C", dark: "#6FB09C", leaves: 8, from: 0, to: 1, wide: 0.13, flat: true },
      { color: "#E6F3DF", dark: "#E6F3DF", leaves: 6, from: 0, to: 0.2, wide: 0.12 },
    ],
  },
};

/** A leaf from one point outward: two soft curves that meet at the tip. */
function leaf(x: number, y: number, angle: number, from: number, to: number, wide: number) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const mid = from + (to - from) * 0.58;
  const at = (out: number, side: number) =>
    `${(x + c * out - s * side).toFixed(1)} ${(y + s * out + c * side).toFixed(1)}`;
  return `M${at(from, 0)}Q${at(mid, wide * 2)} ${at(to, 0)}Q${at(mid, -wide * 2)} ${at(from, 0)}Z`;
}

/** All plants of a row in a few paths, one for each colour: `spots` are their middles. */
export function draw(id: VegId, spots: [x: number, y: number][], perCm: number) {
  const { reach, rings } = PLANTS[id];
  const size = reach * perCm;
  return rings.flatMap((ring) =>
    [0, 1].map((half) => ({
      color: half ? ring.dark : ring.color,
      key: `${ring.to}-${half}`,
      d: spots
        .map(([x, y], index) => {
          if (index % 2 !== half) return "";
          // Every plant stands turned a little differently, always the same way.
          const turn = ((index * 47 + (ring.turn ?? 0)) * Math.PI) / 180;
          return Array.from({ length: ring.leaves }, (_, i) => {
            const angle = ring.flat
              ? (i % 2) * Math.PI + (Math.floor(i / 2) - 1.5) * 0.3
              : turn + (i * 2 * Math.PI) / ring.leaves;
            const out = ring.to * (i % 2 ? 0.88 : 1);
            return leaf(x, y, angle, ring.from * size, out * size, ring.wide * size);
          }).join("");
        })
        .join(""),
    })),
  );
}
