import { PLANS } from "./plans";
import { between, oval, type Spot, strip } from "./shapes";

export const HOLES = PLANS.map((plan, index) => {
  const way: Spot[] = plan.way.map(([x, y]) => ({ x, y }));
  const long = way.slice(1).reduce((sum, spot, at) => sum + between(way[at] ?? spot, spot), 0);
  return {
    number: index + 1,
    par: plan.par,
    metres: plan.metres,
    way,
    tee: way[0] ?? { x: 50, y: 140 },
    flag: way[way.length - 1] ?? { x: 50, y: 25 },
    /** Metres for one step on the field. */
    scale: plan.metres / long,
    fairway: strip(plan.fairway),
    green: oval(...plan.green),
    sand: plan.sand.map((one) => oval(...one)),
    water: plan.water && oval(...plan.water),
    /** Where no tree may stand. */
    clear: [
      ...way.map((at) => ({ at, room: 12 })),
      ...plan.fairway.map(([x, y, half]) => ({ at: { x, y }, room: half + 3 })),
      ...[plan.green, ...plan.sand, ...(plan.water ? [plan.water] : [])].map(([x, y, rx, ry]) => ({
        at: { x, y },
        room: Math.max(rx, ry) + 1,
      })),
    ],
  };
});

export type Hole = (typeof HOLES)[number];
