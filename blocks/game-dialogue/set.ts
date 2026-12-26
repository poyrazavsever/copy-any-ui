/* What is on the cloth at one moment, as a flat list from the back to the front. */
import type { PartId } from "./parts";
import { type Mat, Puppet, type Rod, times } from "./rig";

export const VIEW = { w: 980, h: 800, x: 700 };

/** The slow things: they glide, the puppets act. */
export interface Scenery {
  /** The boat with the ferryman, and the bank with the jetty, along the river. */
  boat: number;
  bank: number;
  /** The tailor's own way: along, and down into the water. */
  foxX: number;
  foxY: number;
  heronX: number;
  /** 0 torn, 1 mended. */
  patch: number;
  /** 0 night, 1 first light. */
  dawn: number;
}

export const nightSet: Scenery = {
  boat: 0,
  bank: 0,
  foxX: 0,
  foxY: 0,
  heronX: 0,
  patch: 0,
  dawn: 0,
};

export interface Item {
  key: string;
  id: PartId;
  m: Mat;
  z: number;
  alpha: number;
  /** Puppets push the scenery behind them aside, so that they stay readable. */
  front: boolean;
}

export interface Shown {
  items: Item[];
  rods: Rod[];
  lamp: [number, number];
}

export const makePuppets = () => ({
  heron: new Puppet("heron", { x: 446, y: 664 }, 1, 0.9),
  fox: new Puppet("fox", { x: 1004, y: 634 }, -1, 0.96),
});

export function compose(
  { heron, fox }: ReturnType<typeof makePuppets>,
  s: Scenery,
  time: number,
): Shown {
  const items: Item[] = [];
  const put = (key: string, id: PartId, m: Mat, z = 0, alpha = 1, front = false) =>
    items.push({ key, id, m, z, alpha, front });
  const bob = Math.sin(time * 1.1) * 4;
  const roll = Math.sin(time * 0.8 + 1) * 0.008;
  const river = Math.sin(time * 0.35) * 26;
  const drift = (s.boat * 0.4) % 120;

  put("moon", "moon", [1, 0, 0, 1, 642 + s.boat * 0.06, 74 + s.dawn * 90], 0.14, 1 - s.dawn * 0.35);
  put("reedsFar", "reeds", [-0.8, 0, 0, 0.8, 60 + s.bank * 1.5 + s.boat * 0.3, 392], 0.3, 0.8);
  put("reedsWest", "reeds", [1, 0, 0, 1, -330 + s.boat * 0.5, 350], 0.2);
  for (const i of [-1, 0, 1])
    put(`back${i}`, "waterBack", [1, 0, 0, 1, -260 + i * 1920 + river * 0.6 - drift, 640], 0.1);

  const rock: Mat = [1, roll, -roll, 1, s.boat + roll * 640, bob - roll * 360];
  const inBoat = (m: Mat) => times(rock, m);
  put("sail", "sail", inBoat([0.9, 0, 0, 0.92, 6, 206]), 0.03);
  const big = 0.72 + (1 - s.patch) * 0.3;
  put(
    "patch",
    "patch",
    inBoat([big, 0.06, -0.06, big, 158, 396]),
    Math.max(0, 1 - s.patch) * 0.8,
    Math.max(0, Math.min(1, s.patch * 1.6)),
  );

  const one = heron.draw();
  const lift = inBoat([1, 0, 0, 1, s.heronX, 0]);
  for (const p of one.parts) put(`heron-${items.length}`, p.id, times(lift, p.m), p.z, 1, true);
  const grip = one.rods[0].from;
  const hang = heron.sway(time);
  const lampM = times(lift, [
    0.86 * Math.cos(hang),
    0.86 * Math.sin(hang),
    -0.86 * Math.sin(hang),
    0.86 * Math.cos(hang),
    grip[0] - 30 * Math.cos(hang),
    grip[1] - 10,
  ]);
  put("lantern", "lantern", lampM, 0.02, 1, true);
  put("boat", "boat", inBoat([1.2, 0, 0, 1, 14, 604]), 0.02);

  put("jetty", "jetty", [1.4, 0, 0, 1, 846 + s.bank, 628], 0.02);
  const two = fox.draw();
  const tail: Mat = [1, 0, 0, 1, s.foxX, s.foxY];
  for (const p of two.parts) put(`fox-${items.length}`, p.id, times(tail, p.m), p.z, 1, true);
  put("reedsEast", "reeds", [1, 0, 0, 1, 1240 + s.bank * 1.1, 372], 0.09);
  put("reedsEnd", "reeds", [-1.1, 0, 0, 1.1, 1690 + s.bank * 1.1, 330], 0.2);
  for (const i of [-1, 0, 1])
    put(`front${i}`, "waterFront", [1, 0, 0, 1, -260 + i * 1920 - river - drift * 1.4, 696], 0.05);

  const along = (m: Mat) => (r: Rod) => ({
    z: r.z,
    from: [r.from[0] + m[4], r.from[1] + m[5]] as [number, number],
    to: [r.to[0] + m[4], r.to[1] + m[5]] as [number, number],
  });
  return {
    items,
    rods: [...one.rods.map(along(lift)), ...two.rods.map(along(tail))],
    lamp: [lampM[0] * 35 + lampM[2] * 70 + lampM[4], lampM[1] * 35 + lampM[3] * 70 + lampM[5]],
  };
}
