import type { Paint } from "./blocks";
import { BALL, LONG, steps, xAt } from "./day";
import { prism, sphere } from "./mesh";
import type { Item, Painter, View } from "./painter";
import type { Point } from "./physics";
import { roomBlocks } from "./rooms";
import type { Paints } from "./set";

/* What each picture shows and how much of the world it frames, in units: left, right, down, up. */
export type Frame = { box: [number, number, number, number]; eye: [number, number, number] };

export const frames = {
  hero: { box: [-6.9, 7.5, -0.95, 6.8], eye: [9.5, 12, 30] },
  day: { box: [-0.5, LONG + 0.9, -0.8, 4.7], eye: [LONG / 2 + 4, 8, 26] },
  rooms: { box: [-7.4, 7.4, -4.4, 4.4], eye: [3, 9, 24] },
  people: { box: [-1.75, 15.75, -0.7, 4.3], eye: [11, 7, 28] },
  tray: { box: [-0.9, 22.3, -0.8, 3.6], eye: [13, 10, 30] },
} satisfies Record<string, Frame>;

export const viewOf = (frame: Frame, width: number): View => {
  const [l, r, d, u] = frame.box;
  const unit = width / (r - l);
  return { width, height: (u - d) * unit, unit, left: -l * unit, top: u * unit, eye: frame.eye };
};

const block = (w: number, h: number): Point[] => [
  [-w / 2, -h / 2],
  [w / 2, -h / 2],
  [w / 2, h / 2],
  [-w / 2, h / 2],
];
const bridge = (w: number, h: number, door: number, leg: number): Point[] => [
  [-w / 2, -h / 2],
  [-door, -h / 2],
  ...Array.from({ length: 29 }, (_, i): Point => {
    const t = Math.PI - (Math.PI * i) / 28;
    return [Math.cos(t) * door, Math.sin(t) * door + leg - h / 2];
  }),
  [door, -h / 2],
  [w / 2, -h / 2],
  [w / 2, h / 2],
  [-w / 2, h / 2],
];

const paint = (p: Paint, paints: Paints) => ({ colour: paints[p], bare: p === "maple" });

export function loadDay(painter: Painter) {
  steps.forEach((step, i) => {
    const w = (step.to - step.from) / 30;
    step.blocks.forEach((b, j) => {
      const shape = b.arch ? bridge(w - 0.03, b.h, w / 4, 0.5) : block(w - 0.03, b.h);
      painter.add(`step-${i}-${j}`, prism(shape, 1.4));
    });
  });
  painter.add("marble", sphere(BALL));
}

export function dayItems(paints: Paints): Item[] {
  return steps.flatMap((step, i) => {
    let y = 0;
    return step.blocks.map((b, j) => {
      y += b.h;
      return {
        mesh: `step-${i}-${j}`,
        ...paint(b.paint, paints),
        x: (xAt(step.from) + xAt(step.to)) / 2,
        y: y - b.h / 2,
      };
    });
  });
}

export function loadRooms(painter: Painter) {
  for (const r of roomBlocks) painter.add(`room-${r.id}`, prism(r.outline, r.high, 0.09));
}

/** t goes from the rooms (0) to the garden (1); up lifts single blocks off the table. */
export function roomItems(paints: Paints, t: number[], up: number[]): Item[] {
  return roomBlocks.map((r, i) => {
    const [a, b] = [r.inside.spot, r.outside.spot];
    const mix = (p = 0, q = 0) => p + (q - p) * t[i];
    return {
      mesh: `room-${r.id}`,
      ...paint(r.paint, paints),
      x: mix(a[0], b[0]),
      y: mix(a[1], b[1]),
      a: mix(a[2], b[2]),
      z: r.high / 2 + up[i],
    };
  });
}

/* The people of the house, built from the box. */
const HEAD = 0.52;
type Bit = [mesh: string, paint: Paint, x: number, y: number];
const g = 1.1 / 3;
export const people: Record<string, Bit[]> = {
  ines: [
    ["roofy", "red", 0, 0.8],
    ["head", "maple", 0, 2.4 + HEAD - 0.12],
  ],
  bram: [
    ["brick", "blue", 0, 0.5],
    ["brick", "yellow", 0, 1.5],
    ["head", "maple", 0, 2 + HEAD],
    ["hat", "red", 0, 2 + HEAD * 2 + 0.18],
  ],
  oda: [
    ["arch", "green", 0, 1.18],
    ["head", "maple", 0, 2 + HEAD],
  ],
  tomas: [
    ["column", "yellow", 0, 1],
    ["slab", "blue", 0, 2.2],
    ["head", "maple", 0, 2.4 + HEAD],
  ],
  yuki: [
    ["cube", "blue", 0, 0.5],
    ["gable", "yellow", 0, 1 + g],
    ["head", "maple", 0, 1.98 + HEAD],
  ],
};

export function loadPeople(painter: Painter) {
  painter.add("head", sphere(HEAD));
  painter.add(
    "roofy",
    prism(
      [
        [-1.25, -0.8],
        [1.25, -0.8],
        [0.12, 1.6],
        [-0.12, 1.6],
      ],
      1,
    ),
  );
  painter.add("hat", prism(block(1.5, 0.36), 1));
  painter.add("slab", prism(block(2, 0.4), 1));
}

export const peopleItems = (paints: Paints): Item[] =>
  Object.values(people).flatMap((bits, i) =>
    bits.map(([mesh, p, x, y]) => ({
      mesh,
      ...paint(p, paints),
      x: x + i * 3.5,
      y,
      upright: mesh === "column",
    })),
  );

/** Five o'clock: the whole box packed again. */
export function loadTray(painter: Painter) {
  painter.add("rail", prism(block(22, 0.35), 1.5));
  painter.add("end", prism(block(0.35, 2.55), 1.5));
}
export function trayItems(paints: Paints): Item[] {
  const all: Bit[] = [
    ["beam", "green", 3.2, 0.25],
    ["roof", "red", 3.2, 0.5 + 1.9 / 3],
    ["arch", "green", 7.85, 1.18],
    ["ball", "red", 7.85, 0.6],
    ["cube", "blue", 9.95, 0.5],
    ["cube", "red", 9.95, 1.5],
    ["cube", "maple", 11, 0.5],
    ["cube", "yellow", 11, 1.5],
    ["plank", "blue", 13.6, 0.25],
    ["plank", "maple", 13.6, 0.75],
    ["wheel", "red", 12.15, 1.5],
    ["wheel", "yellow", 13.15, 1.5],
    ["wheel", "maple", 14.15, 1.5],
    ["wheel", "blue", 15.15, 1.5],
    ["column", "yellow", 16.1, 1],
    ["column", "maple", 16.95, 1],
    ["brick", "yellow", 18.45, 0.5],
    ["brick", "maple", 18.45, 1.5],
    ["gable", "green", 20.55, g],
    ["gable", "yellow", 20.55, 1.1 + g],
    ["rail", "maple", 10.85, -0.19],
    ["rail", "maple", 10.85, 2.75],
    ["end", "maple", -0.0, 1.28],
    ["end", "maple", 21.7, 1.28],
  ];
  return all.map(([mesh, p, x, y]) => ({
    mesh,
    ...paint(p, paints),
    x,
    y,
    z: mesh === "rail" || mesh === "end" ? 0.75 : 0.5,
    upright: mesh === "column" || mesh === "end",
    stripe: mesh === "ball",
  }));
}
