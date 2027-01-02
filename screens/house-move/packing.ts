import {
  type Box,
  FURNITURE,
  type FurnitureId,
  LITRES,
  LORRIES,
  type Lorry,
  type Room,
} from "./data";

/** One thing in the lorry, seen from the side, in metres. */
export type Thing = {
  id: string;
  kind: FurnitureId | "box";
  kg: number;
  long: number;
  high: number;
};
/** `x` counts from the wall behind the cab, `y` from the floor. */
export type Spot = { x: number; y: number };
export type Step = { id: string; name: string; kg: number; things: Thing[] };

const INSIDE_WIDTH = 2;
const BOX_LONG = Math.sqrt(LITRES.big / 1000 / INSIDE_WIDTH);
/** From this weight on a box goes in before the light ones. */
const HEAVY_BOX = 12;

const byWeight = (a: { kg: number }, b: { kg: number }) => b.kg - a.kg;
const sum = (list: { kg: number }[]) => list.reduce((total, { kg }) => total + kg, 0);

/** The load in order: heavy furniture, heavy boxes, light boxes. */
export function loadSteps(boxes: Box[]): Step[] {
  const pieces = [...FURNITURE].sort(byWeight).map(({ id, name, kg, litres, high }) => ({
    id,
    name,
    kg,
    things: [{ id, kind: id, kg, high, long: litres / 1000 / INSIDE_WIDTH / high }],
  }));
  const things = [...boxes].sort(byWeight).map(({ no, kg, size }): Thing => {
    const high = LITRES[size] / 1000 / INSIDE_WIDTH / BOX_LONG;
    return { id: `box ${no}`, kind: "box", kg, long: BOX_LONG, high };
  });
  const heavy = things.filter(({ kg }) => kg >= HEAVY_BOX);
  const light = things.filter(({ kg }) => kg < HEAVY_BOX);
  return [
    ...pieces,
    { id: "heavy", name: `${heavy.length} heavy boxes`, kg: sum(heavy), things: heavy },
    { id: "light", name: `${light.length} light boxes`, kg: sum(light), things: light },
  ].filter((step) => step.things.length > 0);
}

/** Puts each thing in the lowest place it fits, as near to the cab as it can. */
export function pack(steps: Step[], lorry: Lorry) {
  const near = 0.001;
  const spots: Record<string, Spot> = {};
  const inside: (Spot & Thing)[] = [];
  for (const thing of steps.flatMap((step) => step.things)) {
    let best: Spot | null = null;
    for (const x of [0, ...inside.map((other) => other.x + other.long)]) {
      if (x + thing.long > lorry.long + near) continue;
      const under = inside.filter(
        (other) => other.x < x + thing.long - near && x < other.x + other.long - near,
      );
      const y = Math.max(0, ...under.map((other) => other.y + other.high));
      if (y + thing.high > lorry.high + near) continue;
      if (!best || y < best.y - near || (y < best.y + near && x < best.x)) best = { x, y };
    }
    if (!best) continue;
    spots[thing.id] = best;
    inside.push({ ...thing, ...best });
  }
  return spots;
}

/** What has no place in the lorry, step by step. */
export const leftOut = (step: Step, spots: Record<string, Spot>) =>
  step.things.filter(({ id }) => !spots[id]).length;

export const fits = (steps: Step[], lorry: Lorry) => {
  const spots = pack(steps, lorry);
  return steps.every((step) => leftOut(step, spots) === 0);
};

export const smallestFit = (steps: Step[]) => LORRIES.find((lorry) => fits(steps, lorry));

/** The whole load in cubic metres, as "7.6". */
export const cubicMetres = (boxes: Box[]) => {
  const litres =
    FURNITURE.reduce((total, piece) => total + piece.litres, 0) +
    boxes.reduce((total, { size }) => total + LITRES[size], 0);
  return (litres / 1000).toFixed(litres % 100 === 0 ? 1 : 2);
};

export const inRoom = (boxes: Box[], room: Room) => boxes.filter((box) => box.room === room);
