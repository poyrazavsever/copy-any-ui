/** The plan of the town, in drawing units: 1440 wide, houses stand on y = GROUND. */
export const GROUND = 300;
export const OPENS = 16 * 60;
export const CLOSES = 23 * 60;
export const START = 18 * 60 + 30;

export type House = {
  x: number;
  w: number;
  wall: number;
  roof: number;
  shape: "side" | "gable";
  tone: "clay" | "cream" | "slate";
  /** Centres of the window columns, from the left wall. */
  columns: number[];
  /** The column that holds the door on the ground floor. */
  door?: number;
  shop?: boolean;
  solar?: boolean;
  chimney?: number;
};

export const houses: House[] = [
  {
    x: -20,
    w: 170,
    wall: 104,
    roof: 44,
    shape: "side",
    tone: "slate",
    columns: [46, 90, 134],
    door: 2,
    chimney: 36,
  },
  {
    x: 150,
    w: 104,
    wall: 116,
    roof: 56,
    shape: "gable",
    tone: "cream",
    columns: [30, 74],
    door: 0,
  },
  {
    x: 254,
    w: 168,
    wall: 98,
    roof: 42,
    shape: "side",
    tone: "clay",
    columns: [32, 84, 136],
    door: 1,
    solar: true,
  },
  {
    x: 486,
    w: 108,
    wall: 104,
    roof: 58,
    shape: "gable",
    tone: "slate",
    columns: [31, 77],
    door: 1,
  },
  {
    x: 594,
    w: 166,
    wall: 112,
    roof: 44,
    shape: "side",
    tone: "cream",
    columns: [32, 83, 134],
    shop: true,
    chimney: 126,
  },
  { x: 760, w: 100, wall: 94, roof: 54, shape: "gable", tone: "clay", columns: [28, 72], door: 0 },
  {
    x: 942,
    w: 144,
    wall: 92,
    roof: 40,
    shape: "side",
    tone: "slate",
    columns: [28, 72, 116],
    door: 2,
    solar: true,
  },
  {
    x: 1144,
    w: 108,
    wall: 118,
    roof: 58,
    shape: "gable",
    tone: "clay",
    columns: [31, 77],
    door: 0,
  },
  {
    x: 1252,
    w: 208,
    wall: 102,
    roof: 44,
    shape: "side",
    tone: "cream",
    columns: [34, 82, 130, 178],
    door: 3,
    chimney: 44,
  },
];

export type Pane = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  on: number;
  off: number;
};

/** When each window goes on and off: fixed, but as uneven as a real street. */
function habits(n: number) {
  const on = 1010 + ((n * 83) % 29) * 7; // between 16:50 and 20:06
  const off = (n * 7) % 5 === 0 ? 1290 + ((n * 31) % 7) * 10 : Number.POSITIVE_INFINITY;
  return { on, off };
}

const sizes = { w: 22, h: 29 };
const spots = houses.flatMap((house, h) => {
  const top = GROUND - house.wall;
  const upper = house.columns.map((c, i) => ({
    id: `${h}-up-${i}`,
    x: house.x + c - 11,
    y: top + 15,
    ...sizes,
  }));
  const lower = house.shop
    ? [{ id: `${h}-shop`, x: house.x + 20, y: GROUND - 46, w: 84, h: 34 }]
    : house.columns
        .map((c, i) => ({ id: `${h}-low-${i}`, x: house.x + c - 11, y: GROUND - 43, ...sizes }))
        .filter((_, i) => i !== house.door);
  const attic =
    house.shape === "gable"
      ? [{ id: `${h}-attic`, x: house.x + house.w / 2 - 8, y: top - 25, w: 16, h: 18 }]
      : [];
  return [...attic, ...upper, ...lower];
});

export const panes: Pane[] = spots.map((spot, n) => ({
  ...spot,
  ...(spot.id.endsWith("shop") ? { on: OPENS, off: 20 * 60 } : habits(n)),
}));

export const isLit = (pane: Pane, now: number) => now >= pane.on && now < pane.off;

/** Place of each window in the order of lighting up at the first hour. */
export const turn = new Map(
  panes
    .filter((pane) => isLit(pane, START))
    .sort((a, b) => a.on - b.on)
    .map((pane, i) => [pane.id, i]),
);

export const clock = (now: number) =>
  `${Math.floor(now / 60)}:${String(now % 60).padStart(2, "0")}`;
