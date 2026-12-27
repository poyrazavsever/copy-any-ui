import { bowline, eight, MOMENTS, reef, type Tie } from "./ties";

export type KnotId = "eight" | "reef" | "bowline";

export type Knot = {
  id: KnotId;
  name: string;
  use: string;
  tie: Tie;
  /** Radii of rope that fit across a wide and a narrow window, and from top to bottom. */
  wide: number;
  narrow: number;
  tall: number;
  /** Moves the knot into the middle, in radii. */
  up: number;
  loose: string;
  tight: string;
};

export const knots: Knot[] = [
  {
    id: "eight",
    name: "Figure eight",
    use: "Climbers tie themselves in with it.",
    tie: eight,
    wide: 31,
    narrow: 21,
    tall: 12,
    up: -0.2,
    loose: "/blocks/knot-hero/eight-loose.webp",
    tight: "/blocks/knot-hero/eight-tight.webp",
  },
  {
    id: "reef",
    name: "Reef knot",
    use: "Sailors tie up a sail with it.",
    tie: reef,
    wide: 31,
    narrow: 24,
    tall: 12,
    up: 0,
    loose: "/blocks/knot-hero/reef-loose.webp",
    tight: "/blocks/knot-hero/reef-tight.webp",
  },
  {
    id: "bowline",
    name: "Bowline",
    use: "A loop that holds, and still comes undone.",
    tie: bowline,
    wide: 40,
    narrow: 38,
    tall: 15,
    up: -1.2,
    loose: "/blocks/knot-hero/bowline-loose.webp",
    tight: "/blocks/knot-hero/bowline-tight.webp",
  },
];

export const knotOf = (id: KnotId) => knots.find((k) => k.id === id) ?? knots[0];

/** Pixels for one radius of rope. The style sheet does the same sum for the still pictures. */
export const unitFor = (k: Knot, w: number, h: number) =>
  Math.min(w / (w < 700 ? k.narrow : k.wide), h / k.tall);

const opened = new Map<KnotId, Int16Array>();
function moments(k: Knot) {
  let data = opened.get(k.id);
  if (!data) {
    const bytes = Uint8Array.from(atob(k.tie.data), (c) => c.charCodeAt(0));
    data = new Int16Array(bytes.buffer);
    opened.set(k.id, data);
  }
  return data;
}

/** The pieces of rope at a tightness between 0 and 1, as x, y, z in radii. */
export function ropesAt(k: Knot, tightness: number): Float32Array[] {
  const data = moments(k);
  const total = k.tie.sizes.reduce((a, b) => a + b, 0) * 3;
  const at = Math.min(1, Math.max(0, tightness)) * (MOMENTS - 1);
  const i = Math.min(MOMENTS - 2, Math.floor(at));
  const u = at - i;
  let from = 0;
  return k.tie.sizes.map((size) => {
    const out = new Float32Array(size * 3);
    for (let n = 0; n < out.length; n++) {
      const o = from + n;
      out[n] = (data[i * total + o] * (1 - u) + data[(i + 1) * total + o] * u) / 400;
    }
    from += size * 3;
    return out;
  });
}

export const pegAt = (k: Knot, tightness: number) =>
  k.tie.peg && k.tie.peg[0] + (k.tie.peg[1] - k.tie.peg[0]) * Math.min(1, tightness);
