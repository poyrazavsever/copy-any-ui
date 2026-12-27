/*
 * The flight, without any picture: heat, height, wind and where the meadow is.
 * Metres; x to the right, z towards you, so ahead is minus z. Time runs about ten times too fast.
 */

/** The land repeats after this many metres, so nobody flies off the map. */
export const LAND = 8192;
export const CEILING = 900;
export const START = 170;
export const MEADOW = { x: -850, z: -2300, wide: 280 };

export type Wind = { from: number; name: string; push: [number, number]; turn: number };

/** From the ground up. `turn` is the direction of the arrow: 0 is ahead, 90 to the right. */
export const winds: Wind[] = [
  { from: 0, name: "Ahead", push: [0, -62], turn: 0 },
  { from: 225, name: "To the right", push: [66, 0], turn: 90 },
  { from: 450, name: "To the left", push: [-74, 0], turn: 270 },
  { from: 675, name: "Back", push: [0, 68], turn: 180 },
];

const smooth = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

export const layerAt = (height: number) => winds.findLastIndex((w) => height >= w.from);

/** The wind turns within forty metres from one layer to the next, and is weak near the ground. */
export function windAt(height: number): [number, number] {
  let [x, z] = winds[0].push;
  for (const w of winds.slice(1)) {
    const part = smooth((height - w.from + 20) / 40);
    x += (w.push[0] - x) * part;
    z += (w.push[1] - z) * part;
  }
  const near = 0.15 + 0.85 * smooth(height / 60);
  return [x * near, z * near];
}

export type Flight = {
  x: number;
  z: number;
  height: number;
  rise: number;
  /** Heat in the cloth: 0 sinks fastest, 1 climbs fastest, about a half hangs still. */
  heat: number;
  flame: number;
  phase: "hang" | "fly" | "down";
  /** The pilot has gone past the meadow and rides the high wind back. */
  back?: boolean;
};

export const newFlight = (): Flight => ({
  x: 0,
  z: 0,
  height: START,
  rise: 0,
  heat: 0.5,
  flame: 0,
  phase: "hang",
});

/** One small step. True in the moment the basket touches the grass. */
export function fly(f: Flight, burning: boolean, dt: number): boolean {
  f.flame += ((burning ? 1 : 0) - f.flame) * Math.min(1, dt * (burning ? 14 : 7));
  if (f.phase === "hang") {
    if (burning) f.phase = "fly";
    else {
      // The pilot keeps it level until you take over.
      f.z -= 9 * dt;
      return false;
    }
  }
  if (f.phase === "down") {
    if (!burning) return false;
    f.heat += dt * 0.55;
    if (f.heat < 0.52) return false;
    f.phase = "fly";
  }
  // The flame heats quickly, the morning cools slowly; thin air higher up carries less.
  f.heat += (burning ? 0.62 : -0.17 - 0.22 * f.heat) * dt;
  f.heat = Math.min(1, Math.max(0, f.heat));
  const carry = f.heat - 0.44 - 0.22 * smooth((f.height - CEILING + 170) / 170);
  // Three tonnes of air have to be talked round first.
  const slow = f.height < 70 ? 0.38 + 0.62 * (f.height / 70) : 1;
  const want = carry * (carry > 0 ? 120 : 112 * slow);
  f.rise += (want - f.rise) * Math.min(1, dt * 0.85);
  f.height = Math.min(CEILING, f.height + f.rise * dt);
  const [wx, wz] = windAt(f.height);
  f.x += wx * dt;
  f.z += wz * dt;
  if (f.height > 0) return false;
  f.height = 0;
  f.rise = 0;
  f.heat = 0.2;
  f.phase = "down";
  return true;
}

const nearest = (v: number) => v - LAND * Math.round(v / LAND);

/** The way to the closest meadow. */
export function toMeadow(f: { x: number; z: number }) {
  const x = nearest(MEADOW.x - f.x);
  const z = nearest(MEADOW.z - f.z);
  return { x, z, far: Math.hypot(x, z), over: Math.hypot(x, z) < MEADOW.wide };
}

export function direction(way: { x: number; z: number; over: boolean }) {
  if (way.over) return "right below you";
  const side = way.x < 0 ? "left" : "right";
  const long = way.z < 0 ? "ahead" : "behind you";
  if (Math.abs(way.x) < MEADOW.wide * 0.7) return long;
  if (Math.abs(way.z) < MEADOW.wide * 0.7) return `to the ${side}`;
  return `${long}, to the ${side}`;
}

/** Where it comes down if nobody touches the flame any more. */
function comesDown(f: Flight) {
  const g: Flight = { ...f, phase: "fly" };
  for (let i = 0; i < 700; i++) if (fly(g, false, 0.1)) break;
  return toMeadow(g);
}

/** What a patient pilot does: stay in the layer that helps until a fall from here ends well. */
export function pilot(f: Flight): boolean {
  const miss = comesDown(f);
  if (miss.far < MEADOW.wide * 0.7) return false;
  if (miss.z > 150) f.back = true;
  else if (miss.z < -650) f.back = false;
  const level = (h: number) => f.height + f.rise * 1.25 < h;
  if (f.back) return level(790);
  if (Math.abs(miss.x) > MEADOW.wide * 0.4) return level(miss.x < 0 ? 560 : 335);
  return level(130);
}
