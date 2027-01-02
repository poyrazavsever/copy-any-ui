/** Where everything is at one moment of the story, from sealed envelope to open letter. */
export type Pose = {
  /** 0 to 1, how much of the name is written */
  name: number;
  /** degrees, 0 is closed and 180 is open */
  flap: number;
  /** 0 to 1, how far the envelope has come up into the middle */
  lift: number;
  /** height of the lowest third above the envelope's edge, in thirds of the sheet */
  rise: number;
  /** degrees, folding of the middle and the top third */
  middle: number;
  top: number;
};

/** Milliseconds on the story's own clock. */
export const SEALED = 0;
export const INSIDE = 1250;
export const OPEN = 3000;

/** The folded sheet rests this far below the edge, and comes up this far before it unfolds. */
const DEPTH = -0.22;
const CLEAR = 1.08;
/** Just short of flat, so folded paper keeps its order in depth. */
const FOLDED = 179.2;

const smooth = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
const part = (time: number, from: number, to: number) =>
  smooth(Math.min(1, Math.max(0, (time - from) / (to - from))));

export function poseAt(time: number): Pose {
  const flap = part(time, 500, 1200);
  const out = part(time, INSIDE, 1900);
  const middle = FOLDED * (1 - part(time, 1780, 2580));
  const top = FOLDED * (1 - part(time, 2240, OPEN));
  // While the middle third swings up, the sheet sinks back only as fast as the paper clears the edge.
  const sink = (1 - Math.cos((middle * Math.PI) / 180)) / (1 - Math.cos((FOLDED * Math.PI) / 180));
  const rise = time < 1900 && out < 1 ? DEPTH + (CLEAR - DEPTH) * out : CLEAR;
  return {
    name: 1 - part(time, SEALED, 480),
    flap: 180 * flap,
    lift: 1 - part(time, 500, INSIDE),
    rise: rise * sink,
    middle,
    top,
  };
}
