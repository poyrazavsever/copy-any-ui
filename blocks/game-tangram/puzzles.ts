import { type Goal, type Kind, outline, type Pt, R2, wind } from "./geometry";

export type PieceId = "l1" | "l2" | "m" | "s1" | "s2" | "q" | "p";

export const pieces: { id: PieceId; kind: Kind; name: string; colour: string }[] = [
  { id: "l1", kind: "large", name: "Large red triangle", colour: "#ff5a48" },
  { id: "l2", kind: "large", name: "Large yellow triangle", colour: "#ffb629" },
  { id: "m", kind: "medium", name: "Middle blue triangle", colour: "#54b4ff" },
  { id: "s1", kind: "small", name: "Small pink triangle", colour: "#ff93c4" },
  { id: "s2", kind: "small", name: "Small green triangle", colour: "#b8e04a" },
  { id: "q", kind: "square", name: "White square", colour: "#fff1dc" },
  { id: "p", kind: "slant", name: "Violet slanted piece", colour: "#a98bff" },
];

type Parts = Record<PieceId, Pt[]>;
const H = R2 / 2;
/** Air between the sails and the hull. */
const GAP = 0.18;

/** Our own eight shapes, each written down with one solution. */
const drawn: { id: string; name: string; make: string; alive: string; parts: Parts }[] = [
  {
    id: "boat",
    name: "Boat",
    make: "Make a boat",
    alive: "Off it sails",
    parts: {
      s1: [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      q: [
        [1, 0],
        [2, 0],
        [2, 1],
        [1, 1],
      ],
      s2: [
        [2, 0],
        [3, 0],
        [2, 1],
      ],
      p: [
        [3, 0],
        [4, 0],
        [3, 1],
        [2, 1],
      ],
      m: [
        [0, -GAP],
        [R2, -GAP],
        [R2, -R2 - GAP],
      ],
      l1: [
        [R2, -GAP],
        [3 * R2, -GAP],
        [2 * R2, -R2 - GAP],
      ],
      l2: [
        [R2, -GAP],
        [R2, -2 * R2 - GAP],
        [2 * R2, -R2 - GAP],
      ],
    },
  },
  {
    id: "duck",
    name: "Duck",
    make: "Make a duck",
    alive: "It wants bread",
    parts: {
      l1: [
        [0, 0],
        [2, 0],
        [2, 2],
      ],
      l2: [
        [2, 0],
        [4, 0],
        [2, 2],
      ],
      s1: [
        [3, 0],
        [4, 0],
        [4, -1],
      ],
      m: [
        [1, 0],
        [3, 0],
        [2, -1],
      ],
      p: [
        [0, 0],
        [1, 0],
        [0, -1],
        [-1, -1],
      ],
      q: [
        [-1, -1],
        [0, -1],
        [0, -2],
        [-1, -2],
      ],
      s2: [
        [-1, -2],
        [-1, -1],
        [-2, -1],
      ],
    },
  },
  {
    id: "house",
    name: "House",
    make: "Make a house",
    alive: "Somebody is home",
    parts: {
      l1: [
        [0, 2],
        [2, 2],
        [2, 0],
      ],
      l2: [
        [4, 2],
        [2, 2],
        [2, 0],
      ],
      q: [
        [0.5, 2],
        [1.5, 2],
        [1.5, 3],
        [0.5, 3],
      ],
      m: [
        [1.5, 3],
        [3.5, 3],
        [2.5, 2],
      ],
      s1: [
        [1.5, 2],
        [1.5, 3],
        [2.5, 2],
      ],
      s2: [
        [3.5, 2],
        [3.5, 3],
        [2.5, 2],
      ],
      p: [
        [3, 0.4],
        [3, -0.6],
        [4, -1.6],
        [4, -0.6],
      ],
    },
  },
  {
    id: "swallow",
    name: "Swallow",
    make: "Make a swallow",
    alive: "Summer is here",
    parts: {
      s1: [
        [-1, 0],
        [0, 0],
        [0, 1],
      ],
      q: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      s2: [
        [1, 0],
        [2, 0],
        [1, 1],
      ],
      l1: [
        [1, 0],
        [-1, 0],
        [-1, -2],
      ],
      l2: [
        [1, 1],
        [-1, 1],
        [-1, 3],
      ],
      m: [
        [-1, 0],
        [-2, -1],
        [-2, 1],
      ],
      p: [
        [1, 1],
        [2, 0],
        [3, 0],
        [2, 1],
      ],
    },
  },
  {
    id: "fox",
    name: "Fox",
    make: "Make a fox",
    alive: "It heard you",
    parts: {
      m: [
        [0, 0],
        [2, 0],
        [1, 1],
      ],
      s1: [
        [0, 0],
        [1, 0],
        [0, -1],
      ],
      s2: [
        [2, 0],
        [1, 0],
        [2, -1],
      ],
      q: [
        [1, 1],
        [1 + H, 1 - H],
        [1 + R2, 1],
        [1 + H, 1 + H],
      ],
      l1: [
        [1 + R2, 1],
        [1 + R2, 3],
        [R2 - 1, 3],
      ],
      l2: [
        [1 + R2, 1],
        [1 + R2, 3],
        [3 + R2, 3],
      ],
      p: [
        [2 + R2, 2],
        [3 + R2, 3],
        [4 + R2, 3],
        [3 + R2, 2],
      ],
    },
  },
  {
    id: "whale",
    name: "Whale",
    make: "Make a whale",
    alive: "There she blows",
    parts: {
      l1: [
        [0, 0],
        [2, 0],
        [2, 2],
      ],
      l2: [
        [2, 0],
        [2, 2],
        [4, 0],
      ],
      m: [
        [4, 0],
        [5, -1],
        [5, 1],
      ],
      s1: [
        [0, 0],
        [1, 0],
        [1, -1],
      ],
      q: [
        [1, 0],
        [2, 0],
        [2, -1],
        [1, -1],
      ],
      s2: [
        [2, 0],
        [3, 0],
        [2, -1],
      ],
      p: [
        [1.5, -1.4],
        [1.5, -2.4],
        [2.5, -3.4],
        [2.5, -2.4],
      ],
    },
  },
  {
    id: "turtle",
    name: "Turtle",
    make: "Make a turtle",
    alive: "No hurry at all",
    parts: {
      l1: [
        [0, 2],
        [2, 2],
        [2, 0],
      ],
      l2: [
        [4, 2],
        [2, 2],
        [2, 0],
      ],
      s1: [
        [0, 2],
        [1, 2],
        [0, 3],
      ],
      s2: [
        [3, 2],
        [4, 2],
        [4, 3],
      ],
      q: [
        [4, 2],
        [4 + H, 2 - H],
        [4 + R2, 2],
        [4 + H, 2 + H],
      ],
      m: [
        [1, 2],
        [3, 2],
        [2, 3],
      ],
      p: [
        [0, 2],
        [-1, 2],
        [-2, 1],
        [-1, 1],
      ],
    },
  },
  {
    id: "rocket",
    name: "Rocket",
    make: "Make a rocket",
    alive: "And there it goes",
    parts: {
      m: [
        [-1, 0],
        [1, 0],
        [0, -1],
      ],
      l1: [
        [-1, 0],
        [1, 0],
        [-1, 2],
      ],
      l2: [
        [1, 0],
        [1, 2],
        [-1, 2],
      ],
      s1: [
        [-1, 1],
        [-1, 2],
        [-2, 2],
      ],
      s2: [
        [1, 1],
        [1, 2],
        [2, 2],
      ],
      q: [
        [-0.5, 2],
        [0.5, 2],
        [0.5, 3],
        [-0.5, 3],
      ],
      p: [
        [-0.5, 3],
        [0.5, 3],
        [-0.5, 4],
        [-1.5, 4],
      ],
    },
  },
];

export type Puzzle = {
  id: string;
  name: string;
  make: string;
  alive: string;
  parts: Parts;
  goal: Goal;
  /** Half of its width and height. */
  size: Pt;
  /** How far the drawing was moved to stand around 0, 0. */
  shift: Pt;
};

/** Every shape is moved so that the middle of its box is at 0, 0. */
export const puzzles: Puzzle[] = drawn.map((d) => {
  const all = Object.values(d.parts).flat();
  const xs = all.map((c) => c[0]);
  const ys = all.map((c) => c[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2;
  const y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const parts = Object.fromEntries(
    Object.entries(d.parts).map(([k, p]) => [k, wind(p.map((c): Pt => [c[0] - x, c[1] - y]))]),
  ) as Parts;
  return {
    ...d,
    parts,
    goal: outline(Object.values(parts)),
    size: [(Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2],
    shift: [x, y],
  };
});
