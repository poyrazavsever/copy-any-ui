export type Disc = {
  src: string;
  tone: "lilac" | "coral" | "aqua" | "butter" | "leaf" | "stone";
  /** Where on the ring, in degrees, and how far out: 1 is the outer edge. */
  at: number;
  out: number;
  size: number;
  /** 1 is right in front of you, 0 is far away. */
  near: number;
};

// People: the AI portraits already used by the big-quote and team sections and the heroes, cut out.
// Photos: Unsplash. cat photo-1647806422508-0322f33e270b, black cat 1783091363288-2ad7fb267d23,
// dog 1607420376568-7751ff7971d2, parrot 1504579264001-833438f93df2,
// cactus 1528476513691-07e6f563d97f.
export const discs: Disc[] = [
  { src: "a3", tone: "lilac", at: 207, out: 1, size: 190, near: 1 },
  { src: "c2", tone: "aqua", at: 236, out: 0.96, size: 92, near: 0.55 },
  { src: "a2", tone: "aqua", at: 258, out: 0.88, size: 124, near: 0.75 },
  { src: "t4", tone: "stone", at: 279, out: 1.04, size: 70, near: 0.12 },
  { src: "cat", tone: "butter", at: 300, out: 0.93, size: 168, near: 0.95 },
  { src: "c1", tone: "leaf", at: 322, out: 1.02, size: 76, near: 0.2 },
  { src: "a4", tone: "coral", at: 340, out: 1, size: 186, near: 1 },
  { src: "t3", tone: "butter", at: 2, out: 0.72, size: 112, near: 0.68 },
  { src: "cactus", tone: "stone", at: 7, out: 1.06, size: 60, near: 0.4 },
  { src: "b3", tone: "aqua", at: 27, out: 1, size: 188, near: 1 },
  { src: "t1", tone: "leaf", at: 46, out: 0.86, size: 84, near: 0.45 },
  { src: "c3", tone: "coral", at: 62, out: 1.03, size: 74, near: 0.18 },
  { src: "dog", tone: "leaf", at: 84, out: 0.95, size: 166, near: 0.92 },
  { src: "t2", tone: "coral", at: 111, out: 0.9, size: 120, near: 0.72 },
  { src: "c4", tone: "lilac", at: 131, out: 0.7, size: 66, near: 0.2 },
  { src: "a1", tone: "butter", at: 146, out: 1, size: 178, near: 0.97 },
  { src: "b1", tone: "stone", at: 164, out: 0.74, size: 70, near: 0.15 },
  { src: "bird", tone: "coral", at: 180, out: 0.98, size: 148, near: 0.86 },
  { src: "black", tone: "leaf", at: 196, out: 0.68, size: 106, near: 0.6 },
];
