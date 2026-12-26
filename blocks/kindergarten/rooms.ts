import type { Paint, Spot } from "./blocks";
import { circle } from "./mesh";
import type { Point } from "./physics";

/* Six blocks on a table. Inside they are the rooms, outside the same six are the garden. */

export type Place = { name: string; text: string; size: string; spot: Spot };
export type RoomBlock = {
  id: string;
  paint: Paint;
  outline: Point[];
  high: number;
  inside: Place;
  outside: Place;
};

const box = (w: number, h: number): Point[] => [
  [-w / 2, -h / 2],
  [w / 2, -h / 2],
  [w / 2, h / 2],
  [-w / 2, h / 2],
];

export const roomBlocks: RoomBlock[] = [
  {
    id: "big",
    paint: "yellow",
    outline: box(4.92, 2.92),
    high: 1,
    inside: {
      name: "Big room",
      text: "For the threes to sixes. A building floor in the middle that nobody has to clear before Friday.",
      size: "74 m²",
      spot: [-1.5, 2],
    },
    outside: {
      name: "Sand pit",
      text: "Deep enough to stand in. The tap beside it is why the washing machine runs all day.",
      size: "40 m²",
      spot: [1.2, -0.55],
    },
  },
  {
    id: "kitchen",
    paint: "maple",
    outline: box(2.92, 2.92),
    high: 0.8,
    inside: {
      name: "Kitchen",
      text: "Low worktops on one side. Children cut the vegetables, Bram does the oven.",
      size: "22 m²",
      spot: [2.5, 2],
    },
    outside: {
      name: "Vegetable beds",
      text: "Beans, carrots and a pumpkin with a name. What grows here ends up in the soup.",
      size: "18 m²",
      spot: [-3, -0.55],
    },
  },
  {
    id: "hall",
    paint: "green",
    outline: box(7.92, 0.94),
    high: 0.7,
    inside: {
      name: "Hall",
      text: "Thirty-two pegs, thirty-two pairs of boots. Long enough to run, so running is allowed.",
      size: "26 m²",
      spot: [0, 0],
    },
    outside: {
      name: "Balance logs",
      text: "One long trunk, a little higher at the far end. Hands are for holding, not for pulling.",
      size: "9 metres",
      spot: [-0.4, -2.62],
    },
  },
  {
    id: "nest",
    paint: "red",
    outline: Array.from({ length: 33 }, (_, i): Point => {
      const t = Math.PI + (Math.PI * i) / 32;
      return [Math.cos(t) * 1.96, Math.sin(t) * 1.96 + 0.8];
    }),
    high: 1.1,
    inside: {
      name: "Nest",
      text: "For the ones and twos. Its own door to the garden, its own quiet, its own sleeping corner.",
      size: "38 m²",
      spot: [-2, -1.36],
    },
    outside: {
      name: "Hill",
      text: "Up on foot, down on whatever you find. The grass has given up and that is fine.",
      size: "2 metres high",
      spot: [1.2, 1.82, Math.PI],
    },
  },
  {
    id: "workshop",
    paint: "blue",
    outline: [
      [-1.96, 0.75],
      [0, -1.5],
      [1.96, 0.75],
    ],
    high: 0.9,
    inside: {
      name: "Workshop",
      text: "Clay, wood and glue. Real tools hang at the height of the people who use them.",
      size: "24 m²",
      spot: [2, -1.31],
    },
    outside: {
      name: "Willow tent",
      text: "We weave it again every February. By June you cannot see who is inside.",
      size: "Fits seven",
      spot: [-3, 1.77, Math.PI],
    },
  },
  {
    id: "quiet",
    paint: "maple",
    outline: circle(1.15),
    high: 0.6,
    inside: {
      name: "Quiet room",
      text: "One round rug, one lamp, two hundred books. You may come here in the middle of anything.",
      size: "12 m²",
      spot: [-5.25, 0],
    },
    outside: {
      name: "Water pump",
      text: "It takes two to work it: one pumps, one gets wet. Then they swap.",
      size: "One lever",
      spot: [5, -0.55],
    },
  },
];
