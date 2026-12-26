/* What the stage tells a painter. All lengths are in units of the drawings. */
import type { Layer, SetId } from "./story";

/** Where the eye rests, and how far it is from the front edge. */
export const EYE = { x: 900, y: 480, far: 1250 };

/** One sheet on its rail. */
export interface Sheet {
  layer: Layer;
  set: SetId;
  back: boolean;
  /** Later sheets stand in front of earlier ones on the same rail. */
  turn: number;
  x: number;
  v: number;
  goal: number;
  wait: number;
  lean: number;
  leanV: number;
  /** Where the sheet is now: x' = a x + c y + e, y' = b x + d y + f. */
  m: [number, number, number, number, number, number];
}

export interface Light {
  room: number[];
  lamp: number[];
  at: number[];
}

export interface Frame {
  sheets: Sheet[];
  eye: { x: number; y: number };
  light: Light;
  /** How bright the halos of each set are now. */
  halo: Record<string, number>;
}

export interface Painter {
  ready: (set: SetId) => Promise<void>;
  draw: (frame: Frame) => void;
  resize: () => void;
  destroy: () => void;
}
