/*
 * The five plants. A stem is a chain of soft joints: each joint is a spring that wants its own small
 * bend, and the bends add up from the bottom to the top. Heads, buds and leaves hang on frames that
 * ride along with the chain.
 */

export type V3 = [number, number, number];

export const JOINTS = 12;
/** How deep a stem stands in its tube. */
export const DEPTH = 0.8;

export type Tube = { x: number; z: number; h: number };
export const RADIUS = 0.3;
export const TUBES: Tube[] = [
  { x: -2.18, z: 0.1, h: 1.25 },
  { x: -1.47, z: -0.22, h: 2.35 },
  { x: -0.78, z: 0.2, h: 1.7 },
  { x: -0.06, z: -0.3, h: 2.95 },
  { x: 0.62, z: 0.24, h: 1.05 },
  { x: 1.32, z: -0.1, h: 2.05 },
  { x: 2.02, z: 0.18, h: 1.45 },
];

type Kind = "poppy" | "cornflower" | "fennel";
type Head = {
  kind: "poppy" | "bud" | "cornflower" | "fennel" | "leaf" | "feather";
  size: number;
  /** Which way it looks, added to the way the stem grows. */
  face: V3;
  /** Missing for the head at the very top. */
  branch?: { at: number; up: number; out: number; side: number };
};
export type Plant = {
  name: string;
  kind: Kind;
  tube: number;
  length: number;
  lean: number;
  curve: number;
  toward: number;
  thick: number;
  heads: Head[];
};

export const PLANTS: Plant[] = [
  {
    name: "Cornflower",
    kind: "cornflower",
    tube: 0,
    length: 2.25,
    lean: -0.1,
    curve: -0.12,
    toward: 0.12,
    thick: 0.017,
    heads: [
      { kind: "cornflower", size: 0.3, face: [-0.2, 0.1, 1.1] },
      {
        kind: "cornflower",
        size: 0.25,
        face: [0.7, 0.3, 0.7],
        branch: { at: 0.56, up: 0.5, out: 0.42, side: 0.3 },
      },
      {
        kind: "cornflower",
        size: 0.17,
        face: [-0.7, 0.8, 0.3],
        branch: { at: 0.48, up: 0.42, out: 0.4, side: 2.7 },
      },
      {
        kind: "leaf",
        size: 0.62,
        face: [0, 0, 0],
        branch: { at: 0.56, up: 0.03, out: 0.04, side: 2.6 },
      },
      {
        kind: "leaf",
        size: 0.5,
        face: [0, 0, 0],
        branch: { at: 0.48, up: 0.03, out: 0.04, side: 0.5 },
      },
    ],
  },
  {
    name: "Tall poppy",
    kind: "poppy",
    tube: 1,
    length: 2.5,
    lean: -0.06,
    curve: 0.34,
    toward: 0.16,
    thick: 0.019,
    heads: [
      { kind: "poppy", size: 0.5, face: [0.3, 0.35, 0.95] },
      {
        kind: "bud",
        size: 0.17,
        face: [-0.7, -2.2, 0.3],
        branch: { at: 0.5, up: 0.62, out: 0.44, side: 2.9 },
      },
    ],
  },
  {
    name: "Fennel",
    kind: "fennel",
    tube: 3,
    length: 2.45,
    lean: 0.03,
    curve: 0.1,
    toward: 0.05,
    thick: 0.027,
    heads: [
      { kind: "fennel", size: 0.6, face: [0.05, 1.6, 0.5] },
      {
        kind: "fennel",
        size: 0.38,
        face: [0.5, 1.4, 0.5],
        branch: { at: 0.53, up: 0.66, out: 0.62, side: 0.25 },
      },
      {
        kind: "fennel",
        size: 0.3,
        face: [-0.5, 1.4, 0.4],
        branch: { at: 0.44, up: 0.5, out: 0.52, side: 2.9 },
      },
      {
        kind: "feather",
        size: 0.62,
        face: [0, 0, 0],
        branch: { at: 0.44, up: 0.05, out: 0.06, side: 0.4 },
      },
      {
        kind: "feather",
        size: 0.5,
        face: [0, 0, 0],
        branch: { at: 0.55, up: 0.05, out: 0.06, side: 2.6 },
      },
    ],
  },
  {
    name: "Short poppy",
    kind: "poppy",
    tube: 4,
    length: 2.15,
    lean: 0.05,
    curve: -0.22,
    toward: 0.22,
    thick: 0.018,
    heads: [
      { kind: "poppy", size: 0.43, face: [-0.35, 0.25, 1] },
      {
        kind: "poppy",
        size: 0.3,
        face: [0.6, 0.9, 0.5],
        branch: { at: 0.45, up: 0.42, out: 0.42, side: 0.35 },
      },
    ],
  },
  {
    name: "Late cornflower",
    kind: "cornflower",
    tube: 6,
    length: 2.45,
    lean: 0.1,
    curve: 0.2,
    toward: 0.1,
    thick: 0.017,
    heads: [
      { kind: "cornflower", size: 0.29, face: [0.35, 0.3, 1] },
      {
        kind: "cornflower",
        size: 0.24,
        face: [-0.5, 0.6, 0.8],
        branch: { at: 0.6, up: 0.4, out: 0.4, side: 2.6 },
      },
      {
        kind: "cornflower",
        size: 0.16,
        face: [0.8, 0.9, 0.2],
        branch: { at: 0.5, up: 0.46, out: 0.36, side: 0.2 },
      },
      {
        kind: "leaf",
        size: 0.66,
        face: [0, 0, 0],
        branch: { at: 0.5, up: 0.03, out: 0.04, side: 2.8 },
      },
      {
        kind: "leaf",
        size: 0.46,
        face: [0, 0, 0],
        branch: { at: 0.6, up: 0.03, out: 0.04, side: 0.4 },
      },
    ],
  },
];

// Fixed numbers that look loose: the same on every visit.
export function dice(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** What every head is made of, in its own space with y pointing out of the flower. */
export function build() {
  const petals: number[] = [];
  const dots: number[] = [];
  const rods: { a: V3; b: V3; c: V3; r0: number; r1: number; color: V3; frame: number }[] = [];
  let frame = 0;
  const petal = (
    kind: number,
    angle: number,
    seed: number,
    shape: [length: number, width: number, from: number, to: number],
    more: [height: number, ruffle: number, cup: number, inset: number],
    tip: V3,
    base: V3,
  ) => petals.push(frame, kind, angle, seed, ...shape, ...more, ...tip, ...base);
  const dot = (p: V3, size: number, color: V3) => dots.push(frame, ...p, size, ...color);

  PLANTS.forEach((plant, n) => {
    const r = dice(n + 3);
    for (const h of plant.heads) {
      frame++;
      const z = h.size;
      if (h.kind === "poppy") {
        for (let ring = 0; ring < 2; ring++)
          for (let i = 0; i < 3; i++) {
            const shade = 0.86 + r() * 0.28;
            petal(
              0,
              ((i + ring * 0.5 + (r() - 0.5) * 0.22) / 3) * Math.PI * 2,
              r() * 40,
              [
                z * (1.02 - ring * 0.08),
                z * (0.74 + r() * 0.08),
                ring ? 0.62 : 0.3,
                ring ? 1.12 : 0.5 + r() * 0.3,
              ],
              [ring * 0.012, 0.1 * z, 0.17 * z, 0.02],
              [0.8 * shade, 0.042 * shade, 0.012],
              [0.36, 0.008, 0.012],
            );
          }
        dot([0, z * 0.13, 0], z * 0.13, [0.16, 0.2, 0.09]);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          dot(
            [Math.cos(a) * z * 0.075, z * 0.215, Math.sin(a) * z * 0.075],
            z * 0.026,
            [0.03, 0.025, 0.02],
          );
        }
        for (let i = 0; i < 64; i++) {
          const a = r() * Math.PI * 2;
          const d = z * (0.17 + r() * 0.15);
          const y = z * (0.12 + r() * 0.12);
          const p: V3 = [Math.cos(a) * d, y, Math.sin(a) * d];
          dot(p, z * 0.024, i % 4 ? [0.022, 0.018, 0.03] : [0.2, 0.15, 0.09]);
          if (i % 2)
            rods.push({
              a: [0, z * 0.04, 0],
              b: [p[0] * 0.6, y * 0.6, p[2] * 0.6],
              c: p,
              r0: z * 0.006,
              r1: z * 0.004,
              color: [0.05, 0.03, 0.04],
              frame,
            });
        }
      } else if (h.kind === "bud") {
        for (let i = 0; i < 4; i++)
          petal(
            2,
            (i / 4) * Math.PI * 2,
            r() * 40,
            [z * 1.9, z * 0.5, 0.35, 2.7],
            [0, 0.008, -0.05, 0],
            i === 1 ? [0.7, 0.07, 0.02] : [0.2, 0.27, 0.1],
            [0.13, 0.2, 0.07],
          );
      } else if (h.kind === "cornflower") {
        const many = Math.round(9 + z * 14);
        for (let i = 0; i < many; i++) {
          const k = 0.8 + r() * 0.35;
          petal(
            1,
            ((i + (r() - 0.5) * 0.5) / many) * Math.PI * 2,
            r() * 40,
            [z * (0.94 + r() * 0.22), z * (0.25 + r() * 0.06), 0.75, 0.12 + r() * 0.34],
            [z * 0.1, 0.05 * z, 0.35 * z, z * 0.06],
            [0.09 * k, 0.15 * k, 0.93 * k],
            [0.03, 0.03, 0.4],
          );
        }
        for (let i = 0; i < 20; i++)
          petal(
            1,
            r() * Math.PI * 2,
            r() * 40,
            [z * (0.34 + r() * 0.2), z * 0.07, 1.35, 0.7 + r() * 0.5],
            [z * 0.12, 0.01, 0.1 * z, z * 0.03],
            [0.26, 0.07, 0.62],
            [0.12, 0.02, 0.3],
          );
        // The scaly cup under the petals.
        for (let i = 0; i < 10; i++)
          petal(
            2,
            (i / 10) * Math.PI * 2,
            r() * 9,
            [z * 0.5, z * 0.15, -0.1, 2.1],
            [-z * 0.26, 0, 0, z * 0.03],
            [0.17, 0.2, 0.1],
            [0.1, 0.15, 0.07],
          );
      } else if (h.kind === "fennel") {
        const rays = Math.round(13 + z * 20);
        for (let i = 0; i < rays; i++) {
          const a = i * 2.39996;
          const d = Math.sqrt((i + 0.5) / rays) * z;
          const tall = z * (0.78 - 0.3 * (d / z) ** 2 + (r() - 0.5) * 0.07);
          const end: V3 = [Math.cos(a) * d, tall, Math.sin(a) * d];
          rods.push({
            a: [0, 0, 0],
            b: [end[0] * 0.35, tall * 0.6, end[2] * 0.35],
            c: end,
            r0: 0.0065,
            r1: 0.004,
            color: [0.24, 0.32, 0.09],
            frame,
          });
          for (let j = 0; j < 15; j++) {
            const b = j * 2.39996 + i;
            const e = Math.sqrt((j + 0.5) / 15) * z * 0.155;
            const w = 0.8 + r() * 0.4;
            dot(
              [
                end[0] + Math.cos(b) * e,
                tall + z * 0.075 - e * 0.35 + r() * 0.012,
                end[2] + Math.sin(b) * e,
              ],
              0.0125 + r() * 0.007,
              j % 5 === 4 ? [0.4, 0.43, 0.06] : [0.86 * w, 0.62 * w, 0.045],
            );
          }
        }
      } else if (h.kind === "leaf") {
        petal(
          3,
          0,
          r() * 40,
          [z, 0.05, 0.95, 0.25],
          [0, 0.01, 0.02, 0],
          [0.24, 0.33, 0.2],
          [0.14, 0.22, 0.11],
        );
      } else {
        for (let i = 0; i < 46; i++) {
          const t = (i / 46) ** 0.9;
          const s = i % 2 ? 1 : -1;
          const reach = z * 0.36 * (1 - t * 0.75) * (0.7 + r() * 0.5);
          const a: V3 = [t * z * 0.86, t * z * 0.62 - t * t * z * 0.28, 0];
          rods.push({
            a,
            b: [a[0] + reach * 0.45, a[1] + reach * 0.3, s * reach * 0.5],
            c: [
              a[0] + reach * 0.8,
              a[1] + reach * (0.25 + r() * 0.7),
              s * reach * (0.6 + r() * 0.6),
            ],
            r0: 0.0042,
            r1: 0.002,
            color: [0.17, 0.28, 0.07],
            frame,
          });
        }
        rods.push({
          a: [0, 0, 0],
          b: [z * 0.43, z * 0.24 + z * 0.07, 0],
          c: [z * 0.86, z * 0.34, 0],
          r0: 0.009,
          r1: 0.004,
          color: [0.17, 0.27, 0.08],
          frame,
        });
      }
    }
  });
  return {
    petals: new Float32Array(petals),
    dots: new Float32Array(dots),
    rods,
    frames: frame + 1,
  };
}
