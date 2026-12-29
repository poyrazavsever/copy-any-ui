/** The rules of the workshop: how a wall is divided, and what it costs. All lengths in centimetres. */

export const MIN = 180;
export const MAX = 480;
export const TALL = 60;

/** Left to right along the wall. Every wall uses some of these, always in this order. */
export const ROLES = [
  "tallLeft",
  "end",
  "sink",
  "dishwasher",
  "middle",
  "hob",
  "side",
  "far",
  "tallRight",
] as const;
export type Role = (typeof ROLES)[number];
export type Widths = Record<Role, number>;
export type Side = "left" | "right";

export const FRONTS = [
  { id: "oak", name: "Oak", note: "Oiled, darkens a little", colour: "#c79a5f", factor: 1.25 },
  { id: "birch", name: "Birch", note: "Oiled, stays pale", colour: "#ead4a8", factor: 1 },
  { id: "pine", name: "Pine", note: "Painted", colour: "#2b5f4c", factor: 1.12 },
  { id: "chalk", name: "Chalk", note: "Painted", colour: "#f0f0ea", factor: 1.12 },
  { id: "drizzle", name: "Drizzle", note: "Painted", colour: "#8fb0c2", factor: 1.12 },
  { id: "mustard", name: "Mustard", note: "Painted", colour: "#dcab3c", factor: 1.12 },
  { id: "brick", name: "Brick", note: "Painted", colour: "#b9553f", factor: 1.12 },
] as const;
export type Front = (typeof FRONTS)[number]["id"];

export const HANDLES = [
  { id: "grip", name: "Cut grip", each: 0 },
  { id: "knob", name: "Knob", each: 7 },
  { id: "bar", name: "Steel bar", each: 16 },
] as const;
export type Handle = (typeof HANDLES)[number]["id"];

export type Keep = "bodies" | "worktop" | "handles";

export type Kitchen = {
  wall: number;
  front: Front;
  handle: Handle;
  side: Side;
  /** Places above the worktop that carry an open shelf instead of a cupboard. */
  shelves: Role[];
};

export const isTall = (role: Role) => role === "tallLeft" || role === "tallRight";
/** Above the hob sits the extractor, so that place is not up for choice. */
export const canSwap = (role: Role) => !isTall(role) && role !== "hob";
export const frontOf = (id: Front) => FRONTS.find((f) => f.id === id) ?? FRONTS[0];
export const handleOf = (id: Handle) => HANDLES.find((h) => h.id === id) ?? HANDLES[0];

/**
 * One tall unit of 60, a dishwasher of 60 or 45 where it fits, and the rest shared in steps of 5.
 * The odd centimetres go into the wide drawers under the hob, so no filler strip is needed.
 */
export function divide(wall: number, side: Side): Widths {
  const run = wall - TALL;
  const dishwasher = run >= 175 ? 60 : run >= 160 ? 45 : 0;
  const rest = run - dishwasher;
  const count = Math.max(2, Math.floor(rest / 56));
  let step = Math.floor(rest / count / 5) * 5;
  if (rest - step * (count - 1) < 60) step = Math.floor((rest - 60) / (count - 1) / 5) * 5;
  const extras: Role[] =
    side === "left" ? ["middle", "side", "end", "far"] : ["side", "middle", "far", "end"];
  const used = extras.slice(0, count - 2);
  const of = (role: Role) => (used.includes(role) ? step : 0);
  return {
    tallLeft: side === "left" ? TALL : 0,
    end: of("end"),
    sink: step,
    dishwasher,
    middle: of("middle"),
    hob: rest - step * (count - 1),
    side: of("side"),
    far: of("far"),
    tallRight: side === "right" ? TALL : 0,
  };
}

/** A cupboard of 60 or more gets two doors. */
export const leaves = (width: number) => (width >= 60 ? 2 : 1);
export const hasDrawers = (role: Role) => role === "hob" || role === "side" || role === "far";

function countFronts(kitchen: Kitchen, widths: Widths) {
  let total = 2;
  for (const role of ROLES) {
    const w = widths[role];
    if (!w || isTall(role)) continue;
    total += role === "dishwasher" ? 1 : hasDrawers(role) ? 3 : leaves(w);
    if (!canSwap(role) || !kitchen.shelves.includes(role)) total += leaves(w);
  }
  return total;
}

export function price(kitchen: Kitchen, keep: Keep[] = []) {
  const widths = divide(kitchen.wall, kitchen.side);
  const run = kitchen.wall - TALL;
  const shelf = ROLES.reduce(
    (sum, role) => sum + (canSwap(role) && kitchen.shelves.includes(role) ? widths[role] : 0),
    0,
  );
  const units = 14.5 * run + 8.5 * (run - shelf) + 2.5 * shelf + 1550;
  const handles = countFronts(kitchen, widths) * handleOf(kitchen.handle).each;
  const saving: Record<Keep, number> = {
    bodies: Math.round((units * 0.3) / 10) * 10,
    worktop: Math.round((run * 2.6) / 10) * 10,
    handles,
  };
  const full = units * frontOf(kitchen.front).factor + run * 2.6 + handles + 1350;
  const total = keep.reduce((sum, item) => sum - saving[item], full);
  return {
    low: Math.round((total * 0.95) / 100) * 100,
    high: Math.round((total * 1.07) / 100) * 100,
    saving,
  };
}

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export const START: Kitchen = {
  wall: 372,
  front: "pine",
  handle: "grip",
  side: "left",
  shelves: ["sink", "dishwasher"],
};

export const FINISHED: { title: string; text: string; paid: number; kitchen: Kitchen }[] = [
  {
    title: "Flat over the chandlery",
    text: "Nadira cooks for one and wanted a dishwasher anyway. It is a narrow one.",
    paid: 6940,
    kitchen: { wall: 226, front: "birch", handle: "grip", side: "left", shelves: ["sink"] },
  },
  {
    title: "Railway cottage",
    text: "The chimney breast took the right corner, so the tall unit stands against it.",
    paid: 12180,
    kitchen: { wall: 318, front: "oak", handle: "bar", side: "right", shelves: [] },
  },
  {
    title: "Old schoolroom",
    text: "Five at the table every night. Nine drawers, and open shelves by the sink.",
    paid: 14350,
    kitchen: {
      wall: 467,
      front: "drizzle",
      handle: "knob",
      side: "left",
      shelves: ["end", "sink", "dishwasher"],
    },
  },
];

export function describe(kitchen: Kitchen) {
  const front = frontOf(kitchen.front);
  const wood = front.note === "Painted" ? `painted ${front.name.toLowerCase()}` : front.name;
  return `${kitchen.wall} cm, ${wood.toLowerCase()}, ${handleOf(kitchen.handle).name.toLowerCase()}, tall unit ${kitchen.side}`;
}
