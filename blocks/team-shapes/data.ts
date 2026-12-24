/** Four pieces make every shape: quarters of a disc, of a triangle, of a square on its corner. */
export type Kind = "disc" | "triangle" | "square";
/** Where a piece lies: x and y from the middle, and its turn in degrees. */
export type Spot = [number, number, number];

const DISC = 134;
const SIDE = 156;
const HIGH = SIDE * 0.866;
const HALF = 142;

export const piece: Record<Kind, string> = {
  disc: `M0 0H${DISC}A${DISC} ${DISC} 0 0 1 0 ${DISC}Z`,
  triangle: `M0 ${(-HIGH / 1.5).toFixed(1)}L${SIDE / 2} ${(HIGH / 3).toFixed(1)}H${-SIDE / 2}Z`,
  square: `M0 0H${HALF}L0 ${HALF}Z`,
};

/** The pieces locked into one whole shape. */
export const whole: Record<Kind, Spot[]> = {
  disc: [
    [0, 0, 0],
    [0, 0, 90],
    [0, 0, 180],
    [0, 0, 270],
  ],
  triangle: [
    [0, -HIGH / 1.5, 0],
    [SIDE / 2, HIGH / 3, 120],
    [-SIDE / 2, HIGH / 3, -120],
    [0, 0, 180],
  ],
  square: [
    [0, 0, 0],
    [0, 0, 90],
    [0, 0, 180],
    [0, 0, 270],
  ],
};

export type Group = "Direction" | "Design" | "Build";

export type Member = {
  id: string;
  name: [string, string];
  role: string;
  ask: string;
  group: Group;
  kind: Kind;
  /** The pieces taken apart, different for everyone. */
  own: Spot[];
};

const [h, q] = [HIGH / 1.5, 124];

export const members: Member[] = [
  {
    id: "ilse",
    name: ["Ilse", "Kramm"],
    role: "Founder, type director",
    ask: "Ask about letters taller than a bus.",
    group: "Direction",
    kind: "disc",
    own: [
      [-DISC, 0, 360],
      [DISC, 0, 450],
      [DISC, 0, -180],
      [-DISC, 0, -90],
    ],
  },
  {
    id: "teo",
    name: ["Teo", "Marchetti"],
    role: "Designer, wayfinding",
    ask: "Ask why nobody finds the exit.",
    group: "Design",
    kind: "triangle",
    own: [
      [0, -h, 180],
      [h, 0, 270],
      [0, h, -360],
      [-h, 0, 90],
    ],
  },
  {
    id: "noor",
    name: ["Noor", "Sahli"],
    role: "Maker, enamel and steel",
    ask: "Ask to see the kiln.",
    group: "Build",
    kind: "square",
    own: [
      [q, q, 180],
      [-q, q, 270],
      [-q, -q, 360],
      [q, -q, 450],
    ],
  },
  {
    id: "femi",
    name: ["Femi", "Adair"],
    role: "Maker, light and wiring",
    ask: "Ask about signs that hum in tune.",
    group: "Build",
    kind: "square",
    own: [
      [2, 2, 360],
      [-138, 2, 0],
      [-138, -138, 360],
      [2, -138, 0],
    ],
  },
  {
    id: "mara",
    name: ["Mara", "Voss"],
    role: "Designer, colour",
    ask: "Ask for the red with no name.",
    group: "Design",
    kind: "triangle",
    own: [
      [-SIDE / 2, -h / 2, 0],
      [SIDE / 2, h / 2, 180],
      [-SIDE / 2, h / 2, -180],
      [SIDE / 2, -h / 2, 360],
    ],
  },
  {
    id: "otto",
    name: ["Otto", "Lindqvist"],
    role: "Maker, wood type",
    ask: "Ask to pull a print yourself.",
    group: "Build",
    kind: "square",
    own: [
      [2, 2, 360],
      [-HALF, -HALF, 360],
      [-2, -2, 540],
      [HALF, HALF, 180],
    ],
  },
  {
    id: "sol",
    name: ["Sol", "Reyes"],
    role: "Designer, pattern",
    ask: "Ask how a dot becomes a wall.",
    group: "Design",
    kind: "triangle",
    own: [
      [-SIDE / 2, -h, 180],
      [SIDE / 2, h, 360],
      [-SIDE / 2, h, -360],
      [SIDE / 2, -h, -180],
    ],
  },
  {
    id: "yuki",
    name: ["Yuki", "Tamblyn"],
    role: "Partner, runs the studio",
    ask: "Ask when we can start.",
    group: "Direction",
    kind: "disc",
    own: [
      [0, 34, 360],
      [0, -34, 90],
      [0, -34, -180],
      [0, 34, -90],
    ],
  },
];

export const groups: Group[] = ["Direction", "Design", "Build"];
