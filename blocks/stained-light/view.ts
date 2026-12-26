import { TALL, WIDE } from "./panes";

/*
 * Where we stand. The camera looks straight at the back wall, so the words on it stay flat, and
 * the window wall runs towards us on the right. Lengths in metres, screen in CSS pixels.
 */
export type View = {
  /** Pixels per metre at a distance of one metre. */
  zoom: number;
  /** The point of the screen we look at. */
  eye: [number, number];
  /** How high we stand. */
  stand: number;
  /** Distance of the window wall to the right and of the back wall. */
  side: number;
  back: number;
  /** Near edge of the window and its sill. */
  near: number;
  sill: number;
  /** The chair on the stage. */
  chair: [number, number];
  /** Front edge of the stage. */
  stage: number;
};

export const DEEP = 0.34;

export function viewFor(w: number, h: number): View {
  if (w < 700) {
    // The window stands beside the text and the floor begins where the sun path does.
    const k = Math.min(1.35, Math.max(0.88, w / 390));
    const zoom = 380 * k;
    return {
      zoom,
      eye: [w - 16 - (3.8 * zoom) / 5, h - 366 - 136 * k],
      stand: 3,
      side: 3.8,
      back: 8.4,
      near: 5,
      sill: 0.8,
      chair: [-0.35, 7.95],
      stage: 6.6,
    };
  }
  const narrow = Math.min(1, w / 1440);
  const zoom = Math.min(h, 1200) * (w < 1100 ? 0.86 : 0.98);
  const side = 6 - (1 - narrow) * 2.6;
  return {
    zoom,
    eye: [w - (side * zoom) / 6.5 - Math.max(40, (w - 1440) * 0.22 + 64), h * 0.475],
    stand: 3,
    side,
    back: 10,
    near: 6.5,
    sill: 0.8,
    chair: [side - 4.55, 9.15],
    stage: 7.7,
  };
}

/** From the screen to the glass: u and v of the window, or null beside it. */
export function windowAt(view: View, x: number, y: number): [number, number] | null {
  const right = (x - view.eye[0]) / view.zoom;
  if (right <= 0) return null;
  const far = (view.side + DEEP) / right;
  const u = 1 - (far - view.near) / WIDE;
  const v = (view.stand - ((y - view.eye[1]) / view.zoom) * far - view.sill) / TALL;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null;
}

/** The four corners of the opening on the screen. */
export function corners(view: View): [number, number][] {
  const at = (far: number, up: number): [number, number] => [
    view.eye[0] + (view.side / far) * view.zoom,
    view.eye[1] + ((view.stand - up) / far) * view.zoom,
  ];
  const [a, b, top] = [view.near, view.near + WIDE, view.sill + TALL];
  return [at(b, top), at(a, top), at(a, view.sill), at(b, view.sill)];
}
